'use client'

import React from 'react'
import { sendAdminOtp, verifyAdminLoginCode } from '../actions/AuthActions'

export default function AdminLogin(): React.JSX.Element {
	const [codeSent, setCodeSent] = React.useState(false)
	const [code, setCode] = React.useState('')
	const [busy, setBusy] = React.useState(false)
	const [message, setMessage] = React.useState('')

	async function handleSendCode() {
		setBusy(true)
		setMessage('')
		try {
			const result = await sendAdminOtp()
			setMessage(result.message)
			if (result.ok) setCodeSent(true)
		} catch (error) {
			console.error('Failed to request admin login code:', error)
			setMessage('Unable to request a login code. Check the server configuration and try again.')
		} finally {
			setBusy(false)
		}
	}

	async function handleVerify(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault()
		setBusy(true)
		setMessage('')
		try {
			const result = await verifyAdminLoginCode(code)
			setMessage(result.message)
			if (result.ok) window.location.reload()
		} catch (error) {
			console.error('Failed to verify admin login code:', error)
			setMessage('Unable to verify the login code. Please try again.')
		} finally {
			setBusy(false)
		}
	}

	return (
		<main className="flex min-h-dvh items-center justify-center px-6">
			<section className="w-full max-w-md rounded-xl border border-border bg-panel p-8 shadow-xl">
				<h1 className="text-2xl font-bold text-text">Admin login</h1>
				<p className="mt-2 text-sm text-text-muted">
					{codeSent
						? 'Enter the 6-digit code sent to your registered email. It is valid for 5 minutes.'
						: 'Request a one-time login code to access the admin panel.'}
				</p>

				{!codeSent ? (
					<button
						type="button"
						onClick={handleSendCode}
						disabled={busy}
						className="mt-6 w-full rounded-md bg-accent px-4 py-3 font-semibold text-bg cursor-pointer disabled:opacity-60"
					>
						{busy ? 'Sending code...' : 'Send login code'}
					</button>
				) : (
					<form onSubmit={handleVerify} className="mt-6 space-y-4">
						<label htmlFor="admin-otp" className="block text-sm font-medium text-text">
							One-time code
						</label>
						<input
							id="admin-otp"
							name="otp"
							type="text"
							inputMode="numeric"
							autoComplete="one-time-code"
							pattern="[0-9]{6}"
							maxLength={6}
							required
							value={code}
							onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
							className="w-full rounded-md border border-border bg-bg px-4 py-3 text-center font-mono text-xl tracking-[0.4em] text-text"
						/>
						<button
							type="submit"
							disabled={busy || code.length !== 6}
							className="w-full rounded-md bg-accent px-4 py-3 font-semibold text-bg disabled:opacity-60"
						>
							{busy ? 'Verifying...' : 'Verify and log in'}
						</button>
						<button
							type="button"
							onClick={handleSendCode}
							disabled={busy}
							className="w-full py-2 text-sm text-text-muted hover:text-text disabled:opacity-60"
						>
							Send a new code
						</button>
					</form>
				)}

				{message && <p role="status" className="mt-4 text-sm text-text-muted">{message}</p>}
			</section>
		</main>
	)
}
