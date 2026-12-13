'use client'

import { getAllCertificates } from '@/app/(home)/actions/CertificateActions'
import Image from 'next/image'
import React from 'react'
import { MdCloudUpload, MdDelete, MdEdit } from 'react-icons/md'
import {
	createCertificate,
	deleteCertificate,
	updateCertificate,
	uploadCertificateBanner,
} from '../actions/CertificateActions'

type CertificateItem = {
	_id: string
	tite: string
	org: string
	banner: string
	date: Date
	url?: string
}

type CertificateInput = {
	_id: string
	tite: string
	org: string
	banner: string
	date: string
	url: string
}

const emptyInput: CertificateInput = {
	_id: '',
	tite: '',
	org: '',
	banner: '',
	date: '',
	url: '',
}

function normalizeCertificate(certificate: CertificateItem): CertificateItem {
	return { ...certificate, date: new Date(certificate.date) }
}

function sortCertificates(certificates: CertificateItem[]) {
	return [...certificates].sort((a, b) => b.date.getTime() - a.date.getTime())
}

function CertificateCard({
	certificate,
	onUpdate,
	onDelete,
}: {
	certificate: CertificateItem
	onUpdate: (item: CertificateItem) => void
	onDelete: (item: CertificateItem) => void
}) {
	return (
		<div className="bg-bg-elev px-4 py-2 rounded-md flex flex-col gap-2">
			<div className="flex justify-between items-center">
				<span className="text-xs text-accent-2">{certificate._id}</span>
				<div className="flex gap-2">
					<button
						type="button"
						aria-label={`Edit ${certificate.tite}`}
						className="h-8 w-8 p-2 rounded-full bg-border cursor-pointer transition-all duration-300 ease-in-out hover:bg-orange-300"
						onClick={() => onUpdate(certificate)}
					>
						<MdEdit className="h-full w-full" />
					</button>
					<button
						type="button"
						aria-label={`Delete ${certificate.tite}`}
						className="h-8 w-8 p-2 rounded-full bg-border cursor-pointer transition-all duration-300 ease-in-out hover:bg-red-300"
						onClick={() => onDelete(certificate)}
					>
						<MdDelete className="h-full w-full" />
					</button>
				</div>
			</div>
			<div className="flex items-start gap-3">
				<div className="relative h-full aspect-4/3 shrink-0 overflow-hidden rounded-md bg-panel-2">
					<Image
						src={certificate.banner}
						alt={`${certificate.tite} certificate`}
						fill
						unoptimized
						className="object-cover"
					/>
				</div>
				<div className="flex min-w-0 flex-col">
					<h4 className="text-lg font-bold text-text line-clamp-1">{certificate.tite}</h4>
					<p className="text-base font-light text-text-muted line-clamp-1">{certificate.org}</p>
					<p className="text-xs text-text-dim">{certificate.date.getFullYear()}</p>
					<p className="text-sm text-accent-2 line-clamp-1">{certificate.url}</p>
				</div>
			</div>
		</div>
	)
}

export default function Certificate() {
	const [inputObj, setInputObj] = React.useState<CertificateInput>(emptyInput)
	const [certificates, setCertificates] = React.useState<CertificateItem[]>([])
	const [isLoading, setIsLoading] = React.useState(true)
	const [isSaving, setIsSaving] = React.useState(false)
	const [isDraggingBanner, setIsDraggingBanner] = React.useState(false)
	const bannerFileRef = React.useRef<HTMLInputElement>(null)

	React.useEffect(() => {
		let isActive = true

		getAllCertificates()
			.then((items) => {
				if (isActive) setCertificates(items.map(normalizeCertificate))
			})
			.catch((error: unknown) => {
				console.error('Failed to load certificates:', error)
				if (isActive) window.alert('Unable to load certificates.')
			})
			.finally(() => {
				if (isActive) setIsLoading(false)
			})

		return () => {
			isActive = false
		}
	}, [])

	React.useEffect(() => {
		const banner = inputObj.banner
		return () => {
			if (banner.startsWith('blob:')) URL.revokeObjectURL(banner)
		}
	}, [inputObj.banner])

	function resetForm() {
		setInputObj(emptyInput)
		if (bannerFileRef.current) bannerFileRef.current.value = ''
	}

	function selectBanner(file: File) {
		const previewUrl = URL.createObjectURL(file)
		setInputObj((current) => ({ ...current, banner: previewUrl }))
	}

	async function uploadBanner(previewUrl: string): Promise<string> {
		const response = await fetch(previewUrl)
		if (!response.ok) throw new Error('Unable to read the selected certificate image.')

		const blob = await response.blob()
		const file = new File([blob], 'certificate-banner', { type: blob.type })
		const formData = new FormData()
		formData.set('file', file)
		return uploadCertificateBanner(formData)
	}

	function handleBannerFileChange(event: React.ChangeEvent<HTMLInputElement>) {
		const file = event.currentTarget.files?.[0]
		event.currentTarget.value = ''
		if (file) selectBanner(file)
	}

	function handleBannerDrop(event: React.DragEvent<HTMLDivElement>) {
		event.preventDefault()
		setIsDraggingBanner(false)
		const file = event.dataTransfer.files[0]
		if (file && !isSaving) selectBanner(file)
	}

	async function upsertHandler(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault()

		const title = inputObj.tite.trim()
		const org = inputObj.org.trim()
		const dateValue = inputObj.date.trim()
		const url = inputObj.url.trim()
		let banner = inputObj.banner.trim()

		if (!title || !org || !dateValue || !banner) {
			window.alert('Fill in all required fields and choose a certificate image.')
			return
		}

		const date = new Date(dateValue)
		if (Number.isNaN(date.getTime())) {
			window.alert('Enter a valid certificate date.')
			return
		}

		setIsSaving(true)
		try {
			if (banner.startsWith('blob:')) {
				banner = await uploadBanner(banner)
				setInputObj((current) => ({ ...current, banner }))
			}

			const certificateData = { tite: title, org, banner, date, url }
			if (inputObj._id.trim()) {
				const updated = await updateCertificate({ _id: inputObj._id.trim(), ...certificateData })
				if (!updated) {
					window.alert('Certificate not found. It may have already been deleted.')
					return
				}

				const normalized = normalizeCertificate(updated)
				setCertificates((current) => sortCertificates(current.map((item) => item._id === normalized._id ? normalized : item)))
				window.alert('Certificate updated.')
			} else {
				const created = normalizeCertificate(await createCertificate(certificateData))
				setCertificates((current) => sortCertificates([created, ...current]))
				window.alert('Certificate created.')
			}

			resetForm()
		} catch (error) {
			console.error('Failed to save certificate:', error)
			if (error instanceof Error && error.message.startsWith('Certificate was updated, but its previous banner image could not be removed.')) {
				try {
					const latestCertificates = await getAllCertificates()
					setCertificates(sortCertificates(latestCertificates.map(normalizeCertificate)))
					resetForm()
				} catch (refreshError) {
					console.error('Failed to refresh certificates after banner cleanup error:', refreshError)
				}
			}
			window.alert(error instanceof Error ? error.message : 'Unable to save certificate. Check the database connection and try again.')
		} finally {
			setIsSaving(false)
		}
	}

	async function deleteHandler(certificate: CertificateItem) {
		if (!window.confirm(`Delete "${certificate.tite}"?`)) return

		try {
			const deleted = await deleteCertificate(certificate._id)
			if (!deleted) {
				window.alert('Certificate not found. It may have already been deleted.')
				return
			}

			setCertificates((current) => current.filter((item) => item._id !== certificate._id))
			if (inputObj._id === certificate._id) resetForm()
			window.alert('Certificate deleted.')
		} catch (error) {
			console.error('Failed to delete certificate:', error)
			window.alert(error instanceof Error ? error.message : 'Unable to delete certificate. Check the database connection and try again.')
		}
	}

	return (
		<div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden">
			<form onSubmit={upsertHandler} className="bg-panel p-4 rounded-lg w-full flex flex-col gap-4">
				{inputObj._id && (
					<div className="flex flex-col gap-1">
						<label htmlFor="certificate_id" className="text-text-muted uppercase text-sm">ID</label>
						<input
							id="certificate_id"
							disabled
							value={inputObj._id}
							className="outline-none bg-panel-2 border text-accent-2 border-border px-4 py-2 rounded-md"
						/>
					</div>
				)}
				<div className="flex gap-4">
					<div className="flex flex-col gap-4 flex-3">
						<label htmlFor="certificate_title" className="flex flex-col gap-1 text-text-muted uppercase text-sm flex-1">
							<span>Title <span className="text-red-500">*</span></span>
							<input
								id="certificate_title"
								required
								value={inputObj.tite}
								onChange={(event) => setInputObj((current) => ({ ...current, tite: event.target.value }))}
								className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
							/>
						</label>
						<label htmlFor="certificate_org" className="flex flex-col gap-1 text-text-muted uppercase text-sm flex-1">
							<span>Issuer <span className="text-red-500">*</span></span>
							<input
								id="certificate_org"
								required
								value={inputObj.org}
								onChange={(event) => setInputObj((current) => ({ ...current, org: event.target.value }))}
								className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
							/>
						</label>
						<label htmlFor="certificate_date" className="flex flex-col gap-1 text-text-muted uppercase text-sm flex-1">
							<span>Date <span className="text-red-500">*</span></span>
							<input
								id="certificate_date"
								type="date"
								required
								value={inputObj.date}
								onChange={(event) => setInputObj((current) => ({ ...current, date: event.target.value }))}
								className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
							/>
						</label>
						<label htmlFor="certificate_url" className="flex flex-col gap-1 text-text-muted uppercase text-sm flex-1">
							<span>Verification URL</span>
							<input
								id="certificate_url"
								type="url"
								value={inputObj.url}
								onChange={(event) => setInputObj((current) => ({ ...current, url: event.target.value }))}
								className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
							/>
						</label>
					</div>
					<div className="flex flex-col gap-2 flex-2">
						<p className="text-text-muted uppercase text-sm">Certificate image <span className="text-red-500">*</span></p>
						<input
							ref={bannerFileRef}
							id="certificate_banner_file"
							type="file"
							accept="image/jpeg,image/png,image/webp,image/gif"
							disabled={isSaving}
							onChange={handleBannerFileChange}
							className="hidden"
						/>
						<div
							role="button"
							tabIndex={isSaving ? -1 : 0}
							aria-label="Certificate image. Drop an image here or activate to choose a file."
							aria-disabled={isSaving}
							onClick={() => {
								if (!isSaving) bannerFileRef.current?.click()
							}}
							onKeyDown={(event) => {
								if ((event.key === 'Enter' || event.key === ' ') && !isSaving) {
									event.preventDefault()
									bannerFileRef.current?.click()
								}
							}}
							onDragOver={(event) => {
								event.preventDefault()
								if (!isSaving) setIsDraggingBanner(true)
							}}
							onDragLeave={(event) => {
								if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
									setIsDraggingBanner(false)
								}
							}}
							onDrop={handleBannerDrop}
							className={`relative flex w-full aspect-video items-center justify-center overflow-hidden rounded-md border-2 border-dashed bg-panel-2 transition-colors ${isSaving ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
								} ${isDraggingBanner ? 'border-accent bg-panel' : 'border-border hover:border-accent'}`}
						>
							{inputObj.banner ? (
								<Image
									src={inputObj.banner}
									alt={`Certificate preview for ${inputObj.tite || 'certificate'}`}
									fill
									unoptimized
									className="object-contain"
								/>
							) : (
								<div className="flex flex-col items-center gap-2 px-4 text-center text-text-dim">
									<MdCloudUpload className="h-8 w-8" />
									<p className="text-sm">Drop an image here or click to choose one</p>
									<p className="text-xs">JPEG, PNG, WebP or GIF · Max 5 MB</p>
								</div>
							)}
							{inputObj.banner && (
								<div className="absolute inset-x-0 bottom-0 flex justify-center bg-black/60 px-3 py-2 text-xs text-white">
									{isSaving ? 'Saving...' : 'Drop or click to replace image'}
								</div>
							)}
						</div>
					</div>
				</div>
				<div className="flex justify-end gap-4">
					<button type="button" className="button-secondary" onClick={resetForm} disabled={isSaving}>Reset</button>
					<button type="submit" className="button-primary" disabled={isSaving}>
						{isSaving ? 'Saving...' : inputObj._id ? 'Update' : 'Create'}
					</button>
				</div>
			</form>
			<div className="w-full min-h-0 flex-1 overflow-y-auto overscroll-contain">
				<div className="grid grid-cols-2 content-start gap-4">
					{isLoading && <p className="col-span-2 text-sm text-text-dim">Loading certificates...</p>}
					{!isLoading && certificates.length === 0 && <p className="col-span-2 text-sm text-text-dim">No certificates found.</p>}
					{certificates.map((certificate) => (
						<CertificateCard
							key={certificate._id}
							certificate={certificate}
							onUpdate={(item) => setInputObj({
								_id: item._id,
								tite: item.tite,
								org: item.org,
								banner: item.banner,
								date: item.date.toISOString().slice(0, 10),
								url: item.url ?? '',
							})}
							onDelete={deleteHandler}
						/>
					))}
				</div>
			</div>
		</div>
	)
}