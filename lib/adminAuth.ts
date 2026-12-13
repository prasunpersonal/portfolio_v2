import 'server-only'
import { createHmac, randomInt, randomBytes, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import nodemailer from 'nodemailer'
import { connectDB } from '@/lib/db'
import { AdminOtpChallenge } from '@/lib/schemas'

const otpLifetimeMs = 5 * 60 * 1000
const otpCooldownMs = 60 * 1000
const maxOtpAttempts = 5
const sessionLifetimeSeconds = 12 * 60 * 60
const sessionCookieName = 'admin_session'
const otpRecordId = 'admin-login'

function getSessionSecret(): string {
	const secret = process.env.ADMIN_AUTH_SECRET
	if (!secret || secret.length < 32) {
		throw new Error('ADMIN_AUTH_SECRET must be configured with at least 32 characters.')
	}
	return secret
}

function hashOtp(code: string, secret: string): string {
	return createHmac('sha256', secret).update(`admin-otp:${code}`).digest('hex')
}

function createSessionToken(secret: string): string {
	const expiresAt = Math.floor(Date.now() / 1000) + sessionLifetimeSeconds
	const nonce = randomBytes(32).toString('hex')
	const payload = `${expiresAt}.${nonce}`
	const signature = createHmac('sha256', secret).update(payload).digest('hex')
	return `${payload}.${signature}`
}

export async function isAdminAuthenticated(): Promise<boolean> {
	const secret = getSessionSecret()
	const token = (await cookies()).get(sessionCookieName)?.value
	if (!token) return false

	const [expiresAtText, nonce, signature, extra] = token.split('.')
	if (extra !== undefined || !/^\d+$/.test(expiresAtText) || !/^[0-9a-f]{64}$/.test(nonce) || !/^[0-9a-f]{64}$/.test(signature)) {
		return false
	}

	const expiresAt = Number(expiresAtText)
	if (!Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) return false

	const expected = createHmac('sha256', secret).update(`${expiresAtText}.${nonce}`).digest()
	const provided = Buffer.from(signature, 'hex')
	if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) return false

	return true
}

export async function requireAdminSession(): Promise<void> {
	if (!(await isAdminAuthenticated())) throw new Error('Unauthorized: admin login required.')
}

export async function requestAdminOtp(): Promise<{ ok: boolean; message: string }> {
	const email = process.env.GMAIL_ADDRESS
	const password = process.env.GMAIL_PASSWORD
	if (!email || !password) {
		throw new Error('GMAIL_ADDRESS and GMAIL_PASSWORD must be configured to send admin login codes.')
	}
	const secret = getSessionSecret()
	const now = Date.now()
	const sentAt = new Date(now)
	const code = randomInt(0, 1_000_000).toString().padStart(6, '0')
	const codeHash = hashOtp(code, secret)

	await connectDB()
	await AdminOtpChallenge.updateOne(
		{ _id: otpRecordId },
		{ $setOnInsert: { sentAt: new Date(0), attempts: 0 } },
		{ upsert: true },
	)
	const challenge = await AdminOtpChallenge.findOneAndUpdate(
		{
			_id: otpRecordId,
			sentAt: { $lte: new Date(now - otpCooldownMs) },
		},
		{
			$set: {
				codeHash,
				expiresAt: new Date(now + otpLifetimeMs),
				sentAt,
				attempts: 0,
			},
		},
		{ new: true },
	)

	if (!challenge) {
		return { ok: false, message: 'Please wait one minute before requesting another code.' }
	}

	try {
		await nodemailer.createTransport({
			service: 'gmail',
			auth: { user: email, pass: password },
		}).sendMail({
			from: `"Portfolio Admin" <${email}>`,
			to: email,
			subject: 'Your admin login code',
			text: `Your admin login code is ${code}. It expires in 5 minutes.`,
		})
	} catch (error) {
		console.error('Failed to send admin login code:', error)
		await AdminOtpChallenge.updateOne(
			{ _id: otpRecordId, codeHash },
			{ $unset: { codeHash: 1, expiresAt: 1 }, $set: { attempts: 0 } },
		)
		return { ok: false, message: 'Unable to send the login code. Please try again later.' }
	}

	return { ok: true, message: 'A login code was sent to the registered email address.' }
}

export async function verifyAdminOtp(code: string): Promise<{ ok: boolean; message: string }> {
	if (!/^\d{6}$/.test(code)) {
		return { ok: false, message: 'Enter the 6-digit code from your email.' }
	}

	const secret = getSessionSecret()
	await connectDB()
	const challenge = await AdminOtpChallenge.findById(otpRecordId)
	if (!challenge?.codeHash || !challenge.expiresAt || challenge.expiresAt.getTime() <= Date.now()) {
		return { ok: false, message: 'That code has expired. Request a new one.' }
	}
	if (challenge.attempts >= maxOtpAttempts) {
		return { ok: false, message: 'Too many incorrect attempts. Request a new code.' }
	}

	const submittedHash = Buffer.from(hashOtp(code, secret), 'hex')
	const savedHash = Buffer.from(challenge.codeHash, 'hex')
	const matches = submittedHash.length === savedHash.length && timingSafeEqual(submittedHash, savedHash)

	if (!matches) {
		const result = await AdminOtpChallenge.updateOne(
			{
				_id: otpRecordId,
				codeHash: challenge.codeHash,
				expiresAt: { $gt: new Date() },
				attempts: { $lt: maxOtpAttempts },
			},
			{ $inc: { attempts: 1 } },
		)
		if (result.modifiedCount === 0 || challenge.attempts + 1 >= maxOtpAttempts) {
			return { ok: false, message: 'Too many incorrect attempts. Request a new code.' }
		}
		return { ok: false, message: 'The code is incorrect. Check it and try again.' }
	}

	const consumedChallenge = await AdminOtpChallenge.findOneAndUpdate(
		{
			_id: otpRecordId,
			codeHash: challenge.codeHash,
			expiresAt: { $gt: new Date() },
			attempts: { $lt: maxOtpAttempts },
		},
		{ $unset: { codeHash: 1, expiresAt: 1 } },
	)
	if (!consumedChallenge) {
		return { ok: false, message: 'That code is no longer valid. Request a new one.' }
	}

	(await cookies()).set(sessionCookieName, createSessionToken(secret), {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		sameSite: 'strict',
		path: '/',
		maxAge: sessionLifetimeSeconds,
	})
	return { ok: true, message: 'Login successful.' }
}

export async function clearAdminSession(): Promise<void> {
	(await cookies()).delete(sessionCookieName)
}
