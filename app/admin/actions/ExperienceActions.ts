'use server'

import { connectDB } from "@/lib/db"
import { Experience } from "@/lib/schemas"
import { requireAdminSession } from "@/lib/adminAuth"

type CreateExperienceInput = {
	org: string
	role: string
	workMode: string
	workLocation: string
	startDate: Date
	endDate?: Date | null
	highlights: string[]
}

type UpdateExperienceInput = {
	_id: string
} & CreateExperienceInput

export async function createExperience(input: CreateExperienceInput) {
	await requireAdminSession()
	await connectDB()
	const experience = await Experience.create(input)
	const plainExperience = experience.toObject()
	return { ...plainExperience, _id: plainExperience._id.toString() }
}

export async function updateExperience(input: UpdateExperienceInput) {
	await requireAdminSession()
	await connectDB()
	const { _id, ...experienceData } = input
	const experience = await Experience.findByIdAndUpdate(_id, experienceData, {
		new: true,
		runValidators: true,
	}).lean()
	return experience ? ({...experience, _id: experience._id.toString()}) : null
}

export async function deleteExperience(id: string) {
	await requireAdminSession()
	await connectDB()
	const experience = await Experience.findByIdAndDelete(id).lean()
	return experience ? ({...experience, _id: experience._id.toString()}) : null
}