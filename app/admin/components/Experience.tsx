'use client'
import { getAllExperiences } from '@/app/(home)/actions/ExperienceActions'
import type { ExperienceItem } from '@/app/(home)/components/Experience'
import React from 'react'
import { MdDelete, MdEdit } from 'react-icons/md'
import { createExperience, deleteExperience, updateExperience } from '../actions/ExperienceActions'

function normalizeExperience(experience: ExperienceItem): ExperienceItem {
	return {
		...experience,
		startDate: new Date(experience.startDate),
		endDate: experience.endDate ? new Date(experience.endDate) : undefined,
	}
}

function ExperienceCard({ experience, onUpdate, onDelete }: { experience: ExperienceItem, onUpdate: (item: ExperienceItem) => void, onDelete: (item: ExperienceItem) => void }) {
	return (
		<div className='bg-bg-elev px-4 py-2 rounded-md flex flex-col gap-2'>
			<div className='flex justify-between items-center'>
				<span className='text-xs text-accent-2'>{experience._id}</span>
				<div className='flex gap-2 '>
					<MdEdit
						className='h-8 w-8 p-2 rounded-full bg-border cursor-pointer transition-all duration-300 ease-in-out hover:bg-orange-300'
						onClick={() => onUpdate(experience)}
					/>
					<MdDelete
						className='h-8 w-8 p-2 rounded-full bg-border cursor-pointer transition-all duration-300 ease-in-out hover:bg-red-300'
						onClick={() => onDelete(experience)}
					/>
				</div>
			</div>
			<div className='flex flex-col '>
				<h4 className='text-lg font-bold text-text line-clamp-1'>{experience.org}</h4>
				<h6 className='text-base font-light text-text-muted line-clamp-1'>{experience.role}</h6>
				<div className='flex gap-2 text-xs text-text-dim items-center'>
					<span>{experience.workLocation}</span>
					<span className="w-1 h-1 bg-text-dim rounded-full" />
					<span>{experience.workMode}</span>
					<span className="w-1 h-1 bg-text-dim rounded-full" />
					<span>{experience.startDate.getFullYear()} - {experience.endDate ? experience.endDate.getFullYear() : "Present"}</span>
				</div>
			</div>
			<div className='flex flex-col'>
				{experience.highlights?.map((h, i) =>
					<p key={`${experience._id}_h_${i}`} className='text-sm font-normal line-clamp-1'>{h}</p>
				)}
			</div>
		</div>
	)
}

type ExperienceInput = {
	_id: string;
	org: string;
	role: string;
	workMode: string;
	workLocation: string;
	startDate: string;
	endDate: string;
	highlights: string;
}

export default function Experience() {
	const [inputObj, setInputObj] = React.useState<ExperienceInput>({
		_id: "",
		org: "",
		role: "",
		workMode: "",
		workLocation: "",
		startDate: "",
		endDate: "",
		highlights: ""
	})
	const [experiences, setExperiences] = React.useState<ExperienceItem[]>([])
	const [isLoading, setIsLoading] = React.useState(true)
	const [isSaving, setIsSaving] = React.useState(false)

	React.useEffect(() => {
		let isActive = true

		getAllExperiences()
			.then((items) => {
				if (isActive) setExperiences(items.map(normalizeExperience))
			})
			.catch((error: unknown) => {
				console.error('Failed to load experiences:', error)
				if (isActive) window.alert('Unable to load experiences.')
			})
			.finally(() => {
				if (isActive) setIsLoading(false)
			})

		return () => {
			isActive = false
		}
	}, [])

	const resetForm = () => {
		setInputObj({
			_id: "", org: "", role: "", workMode: "", workLocation: "", startDate: "", endDate: "", highlights: ""
		})
	}

	const upsertHandler = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const highlights = inputObj.highlights.split('\n').map((line) => line.trim()).filter(Boolean)

		if (!inputObj.org.trim() || !inputObj.role.trim() || !inputObj.workMode.trim() ||
			!inputObj.workLocation.trim() || !inputObj.startDate.trim() || highlights.length === 0) {
			window.alert('Fill in all required fields and add at least one highlight.')
			return
		}

		const startDate = new Date(inputObj.startDate)
		const endDate = inputObj.endDate.trim() ? new Date(inputObj.endDate) : undefined
		if (Number.isNaN(startDate.getTime()) || (endDate && Number.isNaN(endDate.getTime()))) {
			window.alert('Enter valid dates.')
			return
		}
		if (endDate && endDate < startDate) {
			window.alert('End date must be on or after the start date.')
			return
		}

		const experienceData: Omit<ExperienceItem, '_id'> = {
			org: inputObj.org.trim(),
			role: inputObj.role.trim(),
			workMode: inputObj.workMode.trim(),
			workLocation: inputObj.workLocation.trim(),
			startDate,
			endDate,
			highlights,
		}
		setIsSaving(true)
		try {
			if (inputObj._id.trim()) {
				const updated = await updateExperience({
					_id: inputObj._id.trim(),
					...experienceData,
					endDate: endDate ?? null,
				})
				if (!updated) {
					window.alert('Experience not found. It may have already been deleted.')
					return
				}

				const normalized = normalizeExperience(updated)
				setExperiences((current) => current.map((item) => item._id === normalized._id ? normalized : item))
				window.alert('Experience updated.')
			} else {
				const created = normalizeExperience(await createExperience(experienceData))
				setExperiences((current) => [created, ...current])
				window.alert('Experience created.')
			}

			setInputObj({
				_id: "", org: "", role: "", workMode: "", workLocation: "", startDate: "", endDate: "", highlights: ""
			})
		} catch (error) {
			console.error('Failed to save experience:', error)
			window.alert('Unable to save experience. Check the database connection and try again.')
		} finally {
			setIsSaving(false)
		}
	}

	const deleteHandler = async (experience: ExperienceItem) => {
		if (!window.confirm(`Delete "${experience.role} at ${experience.org}"?`)) return

		try {
			const deleted = await deleteExperience(experience._id)
			if (!deleted) {
				window.alert('Experience not found. It may have already been deleted.')
				return
			}

			setExperiences((current) => current.filter((item) => item._id !== experience._id))
			if (inputObj._id === experience._id) resetForm()
			window.alert('Experience deleted.')
		} catch (error) {
			console.error('Failed to delete experience:', error)
			window.alert('Unable to delete experience. Check the database connection and try again.')
		}
	}

	return (
		<div className='flex h-full min-h-0 flex-col gap-4 overflow-hidden'>
			<form onSubmit={upsertHandler} className='bg-panel p-4 rounded-lg w-full flex flex-col gap-4'>
				{inputObj._id &&
					<div className='flex flex-col gap-1'>
						<label htmlFor="org" className='text-text-muted uppercase text-sm'>ID <span className='text-red-500'>*</span></label>
						<input type="text"
							name="org"
							id="org"
							required
							disabled
							autoComplete="organization"
							value={inputObj._id}
							className='outline-none bg-panel-2 border text-accent-2 pointer-events-none border-border px-4 py-2 rounded-md focus:border-accent transition-colors ease-in-out duration-300' />
					</div>
				}
				<div className='flex gap-4 *:flex-1'>
					<div className='flex flex-col gap-1'>
						<label htmlFor="org" className='text-text-muted uppercase text-sm'>Organisation <span className='text-red-500'>*</span></label>
						<input type="text"
							name="org"
							id="org"
							required
							autoComplete="organization"
							value={inputObj.org}
							onChange={(e) => setInputObj(ip => ({ ...ip, org: e.target.value }))}
							className='outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors ease-in-out duration-300' />
					</div>
					<div className='flex flex-col gap-1'>
						<label htmlFor="start_date" className='text-text-muted uppercase text-sm'>Start Date <span className='text-red-500'>*</span></label>
						<input type="date"
							name="start_date"
							id="start_date"
							required
							value={inputObj.startDate}
							onChange={(e) => setInputObj(ip => ({ ...ip, startDate: e.target.value }))}
							className='outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors ease-in-out duration-300' />
					</div>
					<div className='flex flex-col gap-1'>
						<label htmlFor="end_date" className='text-text-muted uppercase text-sm'>End Date</label>
						<input type="date"
							name="end_date"
							id="end_date"
							value={inputObj.endDate || ""}
							onChange={(e) => setInputObj(ip => ({ ...ip, endDate: e.target.value }))}
							className='outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors ease-in-out duration-300' />
					</div>
				</div>
				<div className='flex gap-4 *:flex-1'>
					<div className='flex flex-col gap-1'>
						<label htmlFor="role" className='text-text-muted uppercase text-sm'>Role <span className='text-red-500'>*</span></label>
						<input type="text"
							name="role"
							id="role"
							required
							value={inputObj.role}
							onChange={(e) => setInputObj(ip => ({ ...ip, role: e.target.value }))}
							className='outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors ease-in-out duration-300' />
					</div>
					<div className='flex flex-col gap-1'>
						<label htmlFor="work_mode" className='text-text-muted uppercase text-sm'>Work Mode <span className='text-red-500'>*</span></label>
						<input type="text"
							name="work_mode"
							id="work_mode"
							required
							value={inputObj.workMode}
							onChange={(e) => setInputObj(ip => ({ ...ip, workMode: e.target.value }))}
							className='outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors ease-in-out duration-300' />
					</div>
					<div className='flex flex-col gap-1'>
						<label htmlFor="work_loc" className='text-text-muted uppercase text-sm'>Work Location <span className='text-red-500'>*</span></label>
						<input type="text"
							name="work_loc"
							id="work_loc"
							required
							value={inputObj.workLocation}
							onChange={(e) => setInputObj(ip => ({ ...ip, workLocation: e.target.value }))}
							className='outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors ease-in-out duration-300' />
					</div>
				</div>
				<div className='flex flex-col gap-1'>
					<label htmlFor="usr_msg" className='text-text-muted uppercase text-sm'>Highlights (one per line)  <span className='text-red-500'>*</span></label>
					<textarea rows={5}
						name="messege"
						id="usr_msg"
						required
						value={inputObj.highlights}
						onChange={(e) => setInputObj(ip => ({ ...ip, highlights: e.target.value }))}
						className='outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors ease-in-out duration-300' />
				</div>
				<div className='flex justify-end gap-4'>
					<button type="button" className="button-secondary" onClick={resetForm}>Reset</button>
					<button type="submit" className="button-primary" disabled={isSaving}>
						{isSaving ? 'Saving...' : inputObj._id ? 'Update' : 'Create'}
					</button>
				</div>
			</form>
			<div className='w-full min-h-0 flex-1 overflow-y-auto overscroll-contain'>
				<div className='grid grid-cols-2 content-start gap-4'>
					{isLoading && <p className="col-span-2 text-sm text-text-dim">Loading experiences...</p>}
					{!isLoading && experiences.length === 0 && <p className="col-span-2 text-sm text-text-dim">No experiences found.</p>}
					{experiences.map(e => <ExperienceCard
						key={e._id}
						experience={e}
						onUpdate={(item) => setInputObj({ ...item, startDate: item.startDate.toISOString().split('T')[0], endDate: item.endDate?.toISOString().split('T')[0] || "", highlights: item.highlights.join('\n') })}
						onDelete={deleteHandler}
					/>
					)}
				</div>
			</div>
		</div>
	)
}
