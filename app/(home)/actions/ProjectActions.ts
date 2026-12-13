'use server'

import { connectDB } from "@/lib/db"
import { Project } from "@/lib/schemas"

export async function getAllProjects() {
	await connectDB()
	const projects = await Project.find().sort({ date: -1 }).lean()
	return projects.map(project => ({ ...project, _id: project._id.toString() }))
}

export async function getProjectById(id: string) {
	await connectDB()
	const project = await Project.findById(id).lean()
	return project ? ({ ...project, _id: project._id.toString() }) : null
}
