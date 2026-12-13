'use server'

import { connectDB } from "@/lib/db"
import { Skill } from "@/lib/schemas"
import { requireAdminSession } from "@/lib/adminAuth"

type CreateSkillInput = {
	name: string
	proficiency: number
	type: string
}

type UpdateSkillInput = {
	_id: string
} & CreateSkillInput

export async function createSkill(input: CreateSkillInput) {
	await requireAdminSession()
	await connectDB()
	const skill = await Skill.create(input)
	const plainSkill = skill.toObject()
	return { ...plainSkill, _id: plainSkill._id.toString() }
}

export async function updateSkill(input: UpdateSkillInput) {
	await requireAdminSession()
	await connectDB()
	const { _id, ...skillData } = input
	const skill = await Skill.findByIdAndUpdate(_id, skillData, {
		new: true,
		runValidators: true,
	}).lean()
	return skill ? ({...skill, _id: skill._id.toString()}) : null
}

export async function deleteSkill(id: string) {
	await requireAdminSession()
	await connectDB()
	const skill = await Skill.findByIdAndDelete(id).lean()
	return skill ? ({...skill, _id: skill._id.toString()}) : null
}