'use server'

import { connectDB } from "@/lib/db"
import { Certificate } from "@/lib/schemas"

export async function getAllCertificates() {
	await connectDB()
	const certificates = await Certificate.find().sort({ date: -1 }).lean()
	return certificates.map(certificate => ({ ...certificate, _id: certificate._id.toString() }))
}

export async function getCertificateById(id: string) {
	await connectDB()
	const certificate = await Certificate.findById(id).lean()
	return certificate ? ({ ...certificate, _id: certificate._id.toString() }) : null
}