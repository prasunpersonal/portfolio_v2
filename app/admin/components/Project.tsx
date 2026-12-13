'use client'

import { getAllProjects } from '@/app/(home)/actions/ProjectActions'
import Image from 'next/image'
import React from 'react'
import { MdCloudUpload, MdDelete, MdEdit } from 'react-icons/md'
import { createProject, deleteProject, updateProject, uploadProjectBanner } from '../actions/ProjectActions'

type ProjectItem = {
	_id: string
	tite: string
	desc: string
	date: Date
	banner: string
	techStack: string[]
	srcUrl: string
	demoUrl: string
}

type ProjectInput = {
	_id: string
	tite: string
	desc: string
	date: string
	banner: string
	techStack: string
	srcUrl: string
	demoUrl: string
}

const emptyInput: ProjectInput = {
	_id: '',
	tite: '',
	desc: '',
	date: '',
	banner: '',
	techStack: '',
	srcUrl: '',
	demoUrl: '',
}

function normalizeProject(project: ProjectItem): ProjectItem {
	return { ...project, date: new Date(project.date) }
}

function sortProjects(projects: ProjectItem[]) {
	return [...projects].sort((a, b) => b.date.getTime() - a.date.getTime())
}

function ProjectCard({
	project,
	onUpdate,
	onDelete,
}: {
	project: ProjectItem
	onUpdate: (item: ProjectItem) => void
	onDelete: (item: ProjectItem) => void
}) {
	return (
		<div className="bg-bg-elev px-4 py-2 rounded-md flex flex-col gap-2">
			<div className="flex justify-between items-center">
				<span className="text-xs text-accent-2">{project._id}</span>
				<div className="flex gap-2">
					<button
						type="button"
						aria-label={`Edit ${project.tite}`}
						className="h-8 w-8 p-2 rounded-full bg-border cursor-pointer transition-all duration-300 ease-in-out hover:bg-orange-300"
						onClick={() => onUpdate(project)}
					>
						<MdEdit className="h-full w-full" />
					</button>
					<button
						type="button"
						aria-label={`Delete ${project.tite}`}
						className="h-8 w-8 p-2 rounded-full bg-border cursor-pointer transition-all duration-300 ease-in-out hover:bg-red-300"
						onClick={() => onDelete(project)}
					>
						<MdDelete className="h-full w-full" />
					</button>
				</div>
			</div>
			<div className="flex items-start gap-3">
				<div className="relative h-full aspect-video shrink-0 overflow-hidden rounded-md bg-panel-2">
					<Image
						src={project.banner}
						alt={`${project.tite} banner`}
						fill
						unoptimized
						className="object-cover"
					/>
				</div>
				<div className="flex min-w-0 flex-col">
					<h4 className="text-lg font-bold text-text line-clamp-1">{project.tite}</h4>
					<p className="text-xs text-text-dim">{project.date.getFullYear()}</p>
					<p className="text-sm text-text-muted line-clamp-2">{project.desc}</p>
					<p className="text-xs text-accent-2 line-clamp-1">{project.techStack.join(', ')}</p>
				</div>
			</div>
		</div>
	)
}

export default function Project() {
	const [inputObj, setInputObj] = React.useState<ProjectInput>(emptyInput)
	const [projects, setProjects] = React.useState<ProjectItem[]>([])
	const [isLoading, setIsLoading] = React.useState(true)
	const [isSaving, setIsSaving] = React.useState(false)
	const [isDraggingBanner, setIsDraggingBanner] = React.useState(false)
	const bannerFileRef = React.useRef<HTMLInputElement>(null)

	React.useEffect(() => {
		let isActive = true

		getAllProjects()
			.then((items) => {
				if (isActive) setProjects(items.map(normalizeProject))
			})
			.catch((error: unknown) => {
				console.error('Failed to load projects:', error)
				if (isActive) window.alert('Unable to load projects.')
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
		if (!response.ok) throw new Error('Unable to read the selected banner image.')

		const blob = await response.blob()
		const file = new File([blob], 'project-banner', { type: blob.type })
		const formData = new FormData()
		formData.set('file', file)
		return uploadProjectBanner(formData)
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
		const desc = inputObj.desc.trim()
		let banner = inputObj.banner.trim()
		const techStack = inputObj.techStack.split('\n').map((line) => line.trim()).filter(Boolean)

		if (!title || !desc || !inputObj.date.trim() || !banner || techStack.length === 0 ||
			!inputObj.srcUrl.trim() || !inputObj.demoUrl.trim()) {
			window.alert('Fill in all required fields and add at least one technology.')
			return
		}

		const date = new Date(inputObj.date)
		if (Number.isNaN(date.getTime())) {
			window.alert('Enter a valid project date.')
			return
		}

		setIsSaving(true)
		try {
			if (banner.startsWith('blob:')) {
				banner = await uploadBanner(banner)
				setInputObj((current) => ({ ...current, banner }))
			}

			const projectData = {
				tite: title,
				desc,
				date,
				banner,
				techStack,
				srcUrl: inputObj.srcUrl.trim(),
				demoUrl: inputObj.demoUrl.trim(),
			}

			if (inputObj._id.trim()) {
				const updated = await updateProject({ _id: inputObj._id.trim(), ...projectData })
				if (!updated) {
					window.alert('Project not found. It may have already been deleted.')
					return
				}

				const normalized = normalizeProject(updated)
				setProjects((current) => sortProjects(current.map((item) => item._id === normalized._id ? normalized : item)))
				window.alert('Project updated.')
			} else {
				const created = normalizeProject(await createProject(projectData))
				setProjects((current) => sortProjects([created, ...current]))
				window.alert('Project created.')
			}

			resetForm()
		} catch (error) {
			console.error('Failed to save project:', error)
			window.alert(error instanceof Error ? error.message : 'Unable to save project. Check the database connection and try again.')
		} finally {
			setIsSaving(false)
		}
	}

	async function deleteHandler(project: ProjectItem) {
		if (!window.confirm(`Delete "${project.tite}"?`)) return

		try {
			const result = await deleteProject(project._id)
			if (!result) {
				window.alert('Project not found. It may have already been deleted.')
				return
			}

			setProjects((current) => current.filter((item) => item._id !== project._id))
			if (inputObj._id === project._id) resetForm()
			window.alert('Project deleted.')
		} catch (error) {
			console.error('Failed to delete project:', error)
			window.alert(error instanceof Error ? error.message : 'Unable to delete project. Check the database connection and try again.')
		}
	}

	return (
		<div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden">
			<form onSubmit={upsertHandler} className="bg-panel p-4 rounded-lg w-full flex flex-col gap-4">
				{inputObj._id && (
					<div className="flex flex-col gap-1">
						<label htmlFor="project_id" className="text-text-muted uppercase text-sm">ID <span className="text-red-500">*</span></label>
						<input
							id="project_id"
							disabled
							value={inputObj._id}
							className="outline-none bg-panel-2 border text-accent-2 border-border px-4 py-2 rounded-md"
						/>
					</div>
				)}
				<div className="flex gap-4">
					<div className='flex flex-col gap-4 flex-3'>
						<label htmlFor="project_title" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
							<span>Title <span className="text-red-500">*</span></span>
							<input
								id="project_title"
								required
								value={inputObj.tite}
								onChange={(event) => setInputObj((current) => ({ ...current, tite: event.target.value }))}
								className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
							/>
						</label>
						<label htmlFor="project_date" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
							<span>Date <span className="text-red-500">*</span></span>
							<input
								id="project_date"
								type="date"
								required
								value={inputObj.date}
								onChange={(event) => setInputObj((current) => ({ ...current, date: event.target.value }))}
								className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
							/>
						</label>
						<label htmlFor="project_src_url" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
							<span>Source URL <span className="text-red-500">*</span></span>
							<input
								id="project_src_url"
								type="url"
								required
								value={inputObj.srcUrl}
								onChange={(event) => setInputObj((current) => ({ ...current, srcUrl: event.target.value }))}
								className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
							/>
						</label>
						<label htmlFor="project_demo_url" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
							<span>Demo URL <span className="text-red-500">*</span></span>
							<input
								id="project_demo_url"
								type="url"
								required
								value={inputObj.demoUrl}
								onChange={(event) => setInputObj((current) => ({ ...current, demoUrl: event.target.value }))}
								className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
							/>
						</label>
					</div>
					<div className="flex flex-col gap-2 flex-2">
						<p className="text-text-muted uppercase text-sm">Project banner <span className="text-red-500">*</span></p>
						<input
							ref={bannerFileRef}
							id="project_banner_file"
							type="file"
							accept="image/jpeg,image/png,image/webp,image/gif"
							disabled={isSaving}
							onChange={handleBannerFileChange}
							className="hidden"
						/>
						<div
							role="button"
							tabIndex={isSaving ? -1 : 0}
							aria-label="Project banner. Drop an image here or activate to choose a file."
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
									alt={`Banner preview for ${inputObj.tite || 'project'}`}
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
									{isSaving ? 'Saving...' : 'Drop or click to replace banner'}
								</div>
							)}
						</div>
					</div>
				</div>

				<div className="flex gap-4">
					<label htmlFor="project_desc" className="flex flex-col gap-1 text-text-muted uppercase text-sm flex-3">
						<span>Description <span className="text-red-500">*</span></span>
						<textarea
							id="project_desc"
							required
							rows={3}
							value={inputObj.desc}
							onChange={(event) => setInputObj((current) => ({ ...current, desc: event.target.value }))}
							className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
						/>
					</label>
					<label htmlFor="project_tech_stack" className="flex flex-col gap-1 text-text-muted uppercase text-sm flex-2">
						<span>Technologies (one per line) <span className="text-red-500">*</span></span>
						<textarea
							id="project_tech_stack"
							required
							rows={3}
							value={inputObj.techStack}
							onChange={(event) => setInputObj((current) => ({ ...current, techStack: event.target.value }))}
							className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
						/>
					</label>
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
					{isLoading && <p className="col-span-2 text-sm text-text-dim">Loading projects...</p>}
					{!isLoading && projects.length === 0 && <p className="col-span-2 text-sm text-text-dim">No projects found.</p>}
					{projects.map((project) => (
						<ProjectCard
							key={project._id}
							project={project}
							onUpdate={(item) => {
								setInputObj({
									_id: item._id,
									tite: item.tite,
									desc: item.desc,
									date: item.date.toISOString().slice(0, 10),
									banner: item.banner,
									techStack: item.techStack.join('\n'),
									srcUrl: item.srcUrl,
									demoUrl: item.demoUrl,
								})
								if (bannerFileRef.current) bannerFileRef.current.value = ''
							}}
							onDelete={deleteHandler}
						/>
					))}
				</div>
			</div>
		</div>
	)
}
