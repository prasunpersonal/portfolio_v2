'use server'

import { randomUUID } from "node:crypto"
import { mkdir, unlink, writeFile } from "node:fs/promises"
import path from "node:path"
import { connectDB } from "@/lib/db"
import { Project } from "@/lib/schemas"
import { requireAdminSession } from "@/lib/adminAuth"

const maxBannerSize = 5 * 1024 * 1024
const bannerTypes = {
	'image/jpeg': { extension: 'jpg', signature: (data: Buffer) => data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff },
	'image/png': { extension: 'png', signature: (data: Buffer) => data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
	'image/webp': { extension: 'webp', signature: (data: Buffer) => data.length >= 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP' },
	'image/gif': { extension: 'gif', signature: (data: Buffer) => data.length >= 6 && (data.toString('ascii', 0, 6) === 'GIF87a' || data.toString('ascii', 0, 6) === 'GIF89a') },
} satisfies Record<string, { extension: string; signature: (data: Buffer) => boolean }>

type CreateProjectInput = {
    tite: string
    desc: string
	date: Date
    banner: string
    techStack: string[]
    srcUrl: string
    demoUrl: string
}

type UpdateProjectInput = {
	_id: string
} & CreateProjectInput

export async function uploadProjectBanner(formData: FormData) {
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
	const imageDirectory = path.join(process.cwd(), 'public', 'images', 'projects')
	try {
		await mkdir(imageDirectory, { recursive: true })
		await writeFile(path.join(imageDirectory, fileName), data, { flag: 'wx' })
	} catch (error) {
		console.error('Failed to save project banner:', error)
		throw new Error('Unable to save the uploaded banner.')
	}

	return `/images/projects/${fileName}`
}

export async function createProject(input: CreateProjectInput) {
	await requireAdminSession()
	await connectDB()
	const project = await Project.create(input)
	const plainProject = project.toObject()
	return { ...plainProject, _id: plainProject._id.toString() }
}

export async function updateProject(input: UpdateProjectInput) {
	await requireAdminSession()
	await connectDB()
	const { _id, ...projectData } = input
	const previousProject = await Project.findById(_id).select({ banner: 1 }).lean()
	if (!previousProject) return null

	const project = await Project.findByIdAndUpdate(_id, projectData, {
		new: true,
		runValidators: true,
	}).lean()
	if (!project) return null

	if (previousProject.banner !== project.banner) {
		try {
			await unlink(path.join(process.cwd(), 'public', ...previousProject.banner?.split('/')))
		} catch (error) {
			console.error('Project was updated, but the previous banner could not be removed:', error)
			throw new Error('Project was updated, but the previous banner image could not be removed.')
		}
	}

	return { ...project, _id: project._id.toString() }
}

export async function deleteProject(id: string) {
	await requireAdminSession()
	await connectDB()
	const project = await Project.findByIdAndDelete(id).lean();
	if (!project) return null

	try {
		await unlink(path.join(process.cwd(), 'public', ...project.banner?.split('/')))
	} catch (error) {
		const isMissingFile = error instanceof Error && 'code' in error && error.code === 'ENOENT'
		if (!isMissingFile) {
			console.error('Project was deleted, but its banner could not be removed:', error)
			throw new Error('Project was deleted, but its banner image could not be removed.')
		}
	}

	return { ...project, _id: project._id.toString() }
}