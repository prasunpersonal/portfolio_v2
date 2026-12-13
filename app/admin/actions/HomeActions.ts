'use server'

import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { defaultHomeSettings, readHomeSettings, writeHomeSettings, type HomeSettingsData } from '@/lib/HomeSettings'
import { requireAdminSession } from '@/lib/adminAuth'

const maxProfileImageSize = 5 * 1024 * 1024
const maxResumeSize = 10 * 1024 * 1024

const profileImageTypes = {
	'image/jpeg': { extension: 'jpg', signature: (data: Buffer) => data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff },
	'image/png': { extension: 'png', signature: (data: Buffer) => data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
	'image/webp': { extension: 'webp', signature: (data: Buffer) => data.length >= 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP' },
} satisfies Record<string, { extension: string; signature: (data: Buffer) => boolean }>

type StoredUpload = {
	url: string
	filePath: string
}

function getText(formData: FormData, key: string, label: string, maxLength: number): string {
	const value = formData.get(key)
	if (typeof value !== 'string') throw new Error(`${label} is required.`)
	const text = value.trim()
	if (text.length > maxLength) throw new Error(`${label} must be no more than ${maxLength} characters.`)
	return text
}

function getOptionalUpload(formData: FormData, key: string, label: string): File | null {
	const value = formData.get(key)
	if (value === null || (value instanceof File && value.size === 0)) return null
	if (!(value instanceof File)) throw new Error(`${label} must be a file.`)
	return value
}

function validateHttpsUrl(value: string, label: string) {
	if (!value) return
	try {
		if (new URL(value).protocol !== 'https:') throw new Error()
	} catch {
		throw new Error(`${label} must be a valid HTTPS URL.`)
	}
}

async function storeProfileImage(file: File): Promise<StoredUpload> {
	if (file.size > maxProfileImageSize) throw new Error('Profile photo must be no more than 5 MB.')
	const fileType = profileImageTypes[file.type as keyof typeof profileImageTypes]
	if (!fileType) throw new Error('Use a JPEG, PNG, or WebP profile photo.')

	const data = Buffer.from(await file.arrayBuffer())
	if (!fileType.signature(data)) throw new Error('The uploaded file does not match its image type.')

	return storeUpload(data, 'profile', fileType.extension)
}

async function storeResume(file: File): Promise<StoredUpload> {
	if (file.size > maxResumeSize) throw new Error('Resume must be no more than 10 MB.')
	if (!file.name.toLowerCase().endsWith('.pdf')) throw new Error('Upload the resume as a PDF.')

	const data = Buffer.from(await file.arrayBuffer())
	if (data.length < 5 || data.toString('ascii', 0, 5) !== '%PDF-') {
		throw new Error('The uploaded file is not a valid PDF.')
	}

	return storeUpload(data, 'resume', 'pdf')
}

async function storeUpload(data: Buffer, folder: 'profile' | 'resume', extension: string): Promise<StoredUpload> {
	const fileName = `${randomUUID()}.${extension}`
	const directory = path.join(process.cwd(), 'public', 'uploads', folder)
	const filePath = path.join(directory, fileName)
	try {
		await mkdir(directory, { recursive: true })
		await writeFile(filePath, data, { flag: 'wx' })
	} catch (error) {
		console.error(`Failed to save home ${folder} upload:`, error)
		throw new Error(`Unable to save the uploaded ${folder === 'profile' ? 'photo' : 'resume'}.`)
	}

	return { url: `/uploads/${folder}/${fileName}`, filePath }
}

function getManagedUploadPath(url: string, folder: 'profile' | 'resume'): string | null {
	const match = url.match(new RegExp(`^/uploads/${folder}/([0-9a-f-]+\\.${folder === 'profile' ? '(?:jpg|png|webp)' : 'pdf'})$`, 'i'))
	if (!match) return null
	return path.join(process.cwd(), 'public', 'uploads', folder, match[1])
}

async function removeOldUpload(url: string, folder: 'profile' | 'resume'): Promise<boolean> {
	const filePath = getManagedUploadPath(url, folder)
	if (!filePath) return false
	try {
		await unlink(filePath)
		return false
	} catch (error) {
		const isMissingFile = error instanceof Error && 'code' in error && error.code === 'ENOENT'
		if (isMissingFile) return false
		console.error(`Failed to remove old home ${folder} upload:`, error)
		return true
	}
}

export async function updateHomeSettings(formData: FormData): Promise<{ settings: HomeSettingsData; cleanupWarning: boolean }> {
	await requireAdminSession()
	const contactEmail = getText(formData, 'contactEmail', 'Contact email', 254)
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
		throw new Error('Enter a valid contact email.')
	}

	const linkedinUrl = getText(formData, 'linkedinUrl', 'LinkedIn URL', 2048)
	const githubUrl = getText(formData, 'githubUrl', 'GitHub URL', 2048)
	const whatsappUrl = getText(formData, 'whatsappUrl', 'WhatsApp URL', 2048)
	validateHttpsUrl(linkedinUrl, 'LinkedIn URL')
	validateHttpsUrl(githubUrl, 'GitHub URL')
	validateHttpsUrl(whatsappUrl, 'WhatsApp URL')

	const description = getText(formData, 'description', 'Description', 2000)
	const about = getText(formData, 'about', 'About', 10000)
	const profileImageFile = getOptionalUpload(formData, 'profileImageFile', 'Profile photo')
	const resumeFile = getOptionalUpload(formData, 'resumeFile', 'Resume')

	const previous = await readHomeSettings()

	const uploadedFiles: string[] = []
	let saved = false
	try {
		const profileUpload = profileImageFile ? await storeProfileImage(profileImageFile) : null
		if (profileUpload) uploadedFiles.push(profileUpload.filePath)
		const resumeUpload = resumeFile ? await storeResume(resumeFile) : null
		if (resumeUpload) uploadedFiles.push(resumeUpload.filePath)

		const settings: HomeSettingsData = {
			profileImage: profileUpload?.url ?? previous.profileImage ?? defaultHomeSettings.profileImage,
			resumeFile: resumeUpload?.url ?? previous.resumeFile ?? defaultHomeSettings.resumeFile,
			contactEmail,
			linkedinUrl,
			githubUrl,
			whatsappUrl,
			description,
			about,
		}
		await writeHomeSettings(settings)
		saved = true

		const cleanupResults = await Promise.all([
			profileUpload && previous?.profileImage && previous.profileImage !== profileUpload.url
				? removeOldUpload(previous.profileImage, 'profile')
				: false,
			resumeUpload && previous?.resumeFile && previous.resumeFile !== resumeUpload.url
				? removeOldUpload(previous.resumeFile, 'resume')
				: false,
		])

		return {
			settings,
			cleanupWarning: cleanupResults.some(Boolean),
		}
	} catch (error) {
		if (!saved) {
			await Promise.all(uploadedFiles.map(async (filePath) => {
				try {
					await unlink(filePath)
				} catch (cleanupError) {
					console.error('Failed to remove an uncommitted home settings upload:', cleanupError)
				}
			}))
		}
		throw error
	}
}
