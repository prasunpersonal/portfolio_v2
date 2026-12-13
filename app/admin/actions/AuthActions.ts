'use server'

import { clearAdminSession, requestAdminOtp, verifyAdminOtp } from '@/lib/adminAuth'

export async function sendAdminOtp() {
	return requestAdminOtp()
}

export async function verifyAdminLoginCode(code: string) {
	return verifyAdminOtp(code)
}

export async function logoutAdmin() {
	await clearAdminSession()
}
