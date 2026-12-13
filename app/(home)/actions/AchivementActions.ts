'use server'

import { connectDB } from "@/lib/db"
import { Achivement } from "@/lib/schemas"

export async function getAllAchivements() {
	await connectDB()
	const achivements = await Achivement.find().sort({ date: -1 }).lean()
	return achivements.map(achivement => ({ ...achivement, _id: achivement._id.toString() }))
}

export async function getAchivementById(id: string) {
	await connectDB()
	const achivement = await Achivement.findById(id).lean()
	return achivement ? ({ ...achivement, _id: achivement._id.toString() }) : null
}
