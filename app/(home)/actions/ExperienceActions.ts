'use server'

import { connectDB } from "@/lib/db"
import { Experience } from "@/lib/schemas"

export async function getAllExperiences() {
	await connectDB()
	const experiences = await Experience.find().sort({ startDate: -1 }).lean()
	return experiences.map(experience => ({ ...experience, _id: experience._id.toString() }))
}

export async function getExperienceById(id: string) {
	await connectDB()
	const experience = await Experience.findById(id).lean()
	return experience ? ({ ...experience, _id: experience._id.toString() }) : null
}
