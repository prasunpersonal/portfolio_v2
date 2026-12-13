'use server'

import { connectDB } from "@/lib/db"
import { Achivement } from "@/lib/schemas"
import { requireAdminSession } from "@/lib/adminAuth"

type CreateAchivementInput = {
    org: string
    title: string
    date: Date
    highlights: string[]
}

type UpdateAchivementInput = {
	_id: string
} & CreateAchivementInput

export async function createAchivement(input: CreateAchivementInput) {
	await requireAdminSession()
	await connectDB()
	const achivement = await Achivement.create(input)
	const plainAchivement = achivement.toObject()
	return { ...plainAchivement, _id: plainAchivement._id.toString() }
}

export async function updateAchivement(input: UpdateAchivementInput) {
	await requireAdminSession()
	await connectDB()
	const { _id, ...achivementData } = input
	const achivement = await Achivement.findByIdAndUpdate(_id, achivementData, {
		new: true,
		runValidators: true,
	}).lean()
	return achivement ? ({...achivement, _id: achivement._id.toString()}) : null
}

export async function deleteAchivement(id: string) {
	await requireAdminSession()
	await connectDB()
	const achivement = await Achivement.findByIdAndDelete(id).lean()
	return achivement ? ({...achivement, _id: achivement._id.toString()}) : null
}