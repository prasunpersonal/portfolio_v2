"use client"

import { getHomeSettings } from '@/app/(home)/actions/HomeActions'
import type { HomeSettingsData } from '@/lib/HomeSettings'
import Image from 'next/image'
import React from 'react'
import { updateHomeSettings } from '../actions/HomeActions'

export default function Home() {
	const [settings, setSettings] = React.useState<HomeSettingsData | null>(null)
	const [isLoading, setIsLoading] = React.useState(true)
	const [isSaving, setIsSaving] = React.useState(false)
	const profileImageInput = React.useRef<HTMLInputElement>(null)
	const resumeInput = React.useRef<HTMLInputElement>(null)

	function updateSetting(key: keyof HomeSettingsData, value: string) {
		setSettings((current) => current ? { ...current, [key]: value } : current)
	}

	React.useEffect(() => {
		let isActive = true
		getHomeSettings()
			.then((currentSettings) => {
				if (isActive) setSettings(currentSettings)
			})
			.catch((error: unknown) => {
				console.error('Failed to load home settings:', error)
				if (isActive) window.alert('Unable to load home settings.')
			})
			.finally(() => {
				if (isActive) setIsLoading(false)
			})

		return () => {
			isActive = false
		}
	}, [])

	async function saveSettings(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault()
		const formData = new FormData(event.currentTarget)
		setIsSaving(true)
		try {
			const result = await updateHomeSettings(formData)
			setSettings(result.settings)
			if (profileImageInput.current) profileImageInput.current.value = ''
			if (resumeInput.current) resumeInput.current.value = ''
			window.alert(result.cleanupWarning
				? 'Home settings saved, but an old uploaded file could not be removed.'
				: 'Home settings saved.')
		} catch (error) {
			console.error('Failed to save home settings:', error)
			window.alert(error instanceof Error ? error.message : 'Unable to save home settings.')
		} finally {
			setIsSaving(false)
		}
	}

	if (isLoading) {
		return <p className="text-sm text-text-dim">Loading home settings...</p>
	}
	if (!settings) {
		return <p className="text-sm text-text-dim">Home settings could not be loaded.</p>
	}

	return (
		<div className="h-full min-h-0 overflow-y-auto overscroll-contain">
			<form onSubmit={saveSettings} className="bg-panel p-4 rounded-lg w-full flex flex-col gap-5">
				<div className="flex items-center gap-4">
					<Image
						src={settings.profileImage}
						alt="Current profile photo"
						width={96}
						height={96}
						unoptimized
						className="h-24 w-24 rounded-full object-cover border border-border"
					/>
					<div className="flex flex-col gap-2">
						<label htmlFor="profile_image" className="text-text-muted uppercase text-sm">Profile photo</label>
						<input
							id="profile_image"
							ref={profileImageInput}
							name="profileImageFile"
							type="file"
							accept="image/jpeg,image/png,image/webp"
							disabled={isSaving}
							className="text-sm text-text-muted cursor-pointer"
						/>
						<p className="text-xs text-text-dim">JPEG, PNG, or WebP; maximum 5 MB.</p>
					</div>
				</div>

				<div className="flex flex-col gap-2">
					<label htmlFor="resume_file" className="text-text-muted uppercase text-sm">Resume PDF</label>
					{settings.resumeFile && (
						<a href={settings.resumeFile} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline">
							View current resume
						</a>
					)}
					<input
						id="resume_file"
						ref={resumeInput}
						name="resumeFile"
						type="file"
						accept="application/pdf,.pdf"
						disabled={isSaving}
						className="text-sm text-text-muted cursor-pointer"
					/>
					<p className="text-xs text-text-dim">PDF only; maximum 10 MB. Uploading a new file replaces the current one.</p>
				</div>

				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
					<label htmlFor="contact_email" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
						Contact email
						<input
							id="contact_email"
							name="contactEmail"
							type="email"
							required
							maxLength={254}
							value={settings.contactEmail}
							onChange={(event) => updateSetting('contactEmail', event.currentTarget.value)}
							disabled={isSaving}
							className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent"
						/>
					</label>
					<label htmlFor="linkedin_url" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
						LinkedIn URL
						<input
							id="linkedin_url"
							name="linkedinUrl"
							type="url"
							maxLength={2048}
							value={settings.linkedinUrl}
							onChange={(event) => updateSetting('linkedinUrl', event.currentTarget.value)}
							disabled={isSaving}
							placeholder="https://www.linkedin.com/in/..."
							className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent"
						/>
					</label>
					<label htmlFor="github_url" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
						GitHub URL
						<input
							id="github_url"
							name="githubUrl"
							type="url"
							maxLength={2048}
							value={settings.githubUrl}
							onChange={(event) => updateSetting('githubUrl', event.currentTarget.value)}
							disabled={isSaving}
							placeholder="https://github.com/..."
							className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent"
						/>
					</label>
					<label htmlFor="whatsapp_url" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
						WhatsApp URL
						<input
							id="whatsapp_url"
							name="whatsappUrl"
							type="url"
							maxLength={2048}
							value={settings.whatsappUrl}
							onChange={(event) => updateSetting('whatsappUrl', event.currentTarget.value)}
							disabled={isSaving}
							placeholder="https://wa.me/..."
							className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent"
						/>
					</label>
				</div>
				<label htmlFor="home_description" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
					Home description
					<textarea
						id="home_description"
						name="description"
						rows={3}
						maxLength={2000}
						value={settings.description}
						onChange={(event) => updateSetting('description', event.currentTarget.value)}
						disabled={isSaving}
						className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent"
					/>
				</label>
				<label htmlFor="about_text" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
					About
					<textarea
						id="about_text"
						name="about"
						rows={8}
						maxLength={10000}
						value={settings.about}
						onChange={(event) => updateSetting('about', event.currentTarget.value)}
						disabled={isSaving}
						placeholder="Use a blank line to start a new paragraph."
						className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent"
					/>
				</label>
				<div className="flex justify-end">
					<button type="submit" className="button-primary" disabled={isSaving}>
						{isSaving ? 'Saving...' : 'Save Home Settings'}
					</button>
				</div>
				<p className="text-xs text-text-dim">Uploaded files are stored on this server and require persistent writable storage.</p>
			</form>
		</div>
	)
}