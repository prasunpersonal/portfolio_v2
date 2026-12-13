'use server'

import { connectDB } from "@/lib/db"
import { Skill } from "@/lib/schemas"

export async function getAllSkills() {
	await connectDB()
	const skills = await Skill.find().sort({ type: 1, name: 1 }).lean()
	return skills.map(skill => ({ ...skill, _id: skill._id.toString() }))
}

export async function getSkillById(id: string) {
	await connectDB()
	const skill = await Skill.findById(id).lean()
	return skill ? ({ ...skill, _id: skill._id.toString() }) : null
}
