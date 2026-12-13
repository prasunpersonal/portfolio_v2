'use server'

import { randomUUID } from "node:crypto"
import { mkdir, unlink, writeFile } from "node:fs/promises"
import path from "node:path"
import { connectDB } from "@/lib/db"
import { Certificate } from "@/lib/schemas"
import { requireAdminSession } from "@/lib/adminAuth"

const maxBannerSize = 5 * 1024 * 1024
const bannerTypes = {
	'image/jpeg': { extension: 'jpg', signature: (data: Buffer) => data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff },
	'image/png': { extension: 'png', signature: (data: Buffer) => data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
	'image/webp': { extension: 'webp', signature: (data: Buffer) => data.length >= 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP' },
	'image/gif': { extension: 'gif', signature: (data: Buffer) => data.length >= 6 && (data.toString('ascii', 0, 6) === 'GIF87a' || data.toString('ascii', 0, 6) === 'GIF89a') },
} satisfies Record<string, { extension: string; signature: (data: Buffer) => boolean }>

type CreateCertificateInput = {
	tite: string
	org: string
	banner: string
	date: Date
	url?: string
}

type UpdateCertificateInput = {
	_id: string
} & CreateCertificateInput

export async function uploadCertificateBanner(formData: FormData) {
	await requireAdminSession()
	const file = formData.get('file')
	if (!(file instanceof File)) {
		throw new Error('Choose an image file to upload.')
	}
	if (file.size === 0 || file.size > maxBannerSize) {
		throw new Error('Image must be larger than 0 bytes and no more than 5 MB.')
	}

	const bannerType = Object.entries(bannerTypes).find(([mimeType]) => mimeType === file.type)?.[1]
	if (!bannerType) {
		throw new Error('Use a JPEG, PNG, WebP, or GIF image.')
	}

	const data = Buffer.from(await file.arrayBuffer())
	if (!bannerType.signature(data)) {
		throw new Error('The uploaded file does not match its image type.')
	}

	const fileName = `${randomUUID()}.${bannerType.extension}`
	const imageDirectory = path.join(process.cwd(), 'public', 'images', 'certificates')
	try {
		await mkdir(imageDirectory, { recursive: true })
		await writeFile(path.join(imageDirectory, fileName), data, { flag: 'wx' })
	} catch (error) {
		console.error('Failed to save certificate banner:', error)
		throw new Error('Unable to save the uploaded certificate banner.')
	}

	return `/images/certificates/${fileName}`
}

export async function createCertificate(input: CreateCertificateInput) {
	await requireAdminSession()
	await connectDB()
	const certificate = await Certificate.create(input)
	const plainCertificate = certificate.toObject()
	return { ...plainCertificate, _id: plainCertificate._id.toString() }
}

export async function updateCertificate(input: UpdateCertificateInput) {
	await requireAdminSession()
	await connectDB()
	const { _id, ...certificateData } = input
	const previousCertificate = await Certificate.findById(_id).select({ banner: 1 }).lean()
	if (!previousCertificate) return null

	const certificate = await Certificate.findByIdAndUpdate(_id, certificateData, {
		new: true,
		runValidators: true,
	}).lean()
	if (!certificate) return null

	if (previousCertificate.banner !== certificate.banner) {
		try {
			await unlink(path.join(process.cwd(), 'public', ...previousCertificate.banner?.split('/')))
		} catch (error) {
			console.error('Certificate was updated, but its previous banner could not be removed:', error)
			throw new Error('Certificate was updated, but its previous banner image could not be removed.')
		}
	}

	return { ...certificate, _id: certificate._id.toString() }
}

export async function deleteCertificate(id: string) {
	await requireAdminSession()
	await connectDB()
	const certificate = await Certificate.findByIdAndDelete(id).lean()
	if (!certificate) return null

	try {
		await unlink(path.join(process.cwd(), 'public', ...certificate.banner?.split('/')))
	} catch (error) {
		const isMissingFile = error instanceof Error && 'code' in error && error.code === 'ENOENT'
		if (!isMissingFile) {
			console.error('Certificate was deleted, but its banner could not be removed:', error)
			throw new Error('Certificate was deleted, but its banner image could not be removed.')
		}
	}

	return { ...certificate, _id: certificate._id.toString() }
}