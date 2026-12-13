'use client'

import { getAllSkills } from '@/app/(home)/actions/SkillActions'
import React from 'react'
import { MdDelete, MdEdit } from 'react-icons/md'
import { createSkill, deleteSkill, updateSkill } from '../actions/SkillActions'

const skillTypes = [
	'Languages & Scripts',
	'Frameworks & Libraries',
	'Cloud & Servers',
	'Data & Tools',
] as const

type SkillItem = {
	_id: string
	name: string
	proficiency: number
	type: string
}

type SkillInput = {
	_id: string
	name: string
	proficiency: string
	type: string
}

const emptyInput: SkillInput = {
	_id: '',
	name: '',
	proficiency: '',
	type: '',
}

function SkillCard({
	skill,
	onUpdate,
	onDelete,
}: {
	skill: SkillItem
	onUpdate: (item: SkillItem) => void
	onDelete: (item: SkillItem) => void
}) {
	return (
		<div className="bg-bg-elev px-4 py-2 rounded-md flex flex-col gap-2">
			<div className="flex justify-between items-center">
				<span className="text-xs text-accent-2">{skill._id}</span>
				<div className="flex gap-2">
					<button
						type="button"
						aria-label={`Edit ${skill.name}`}
						className="h-8 w-8 p-2 rounded-full bg-border cursor-pointer transition-all duration-300 ease-in-out hover:bg-orange-300"
						onClick={() => onUpdate(skill)}
					>
						<MdEdit className="h-full w-full" />
					</button>
					<button
						type="button"
						aria-label={`Delete ${skill.name}`}
						className="h-8 w-8 p-2 rounded-full bg-border cursor-pointer transition-all duration-300 ease-in-out hover:bg-red-300"
						onClick={() => onDelete(skill)}
					>
						<MdDelete className="h-full w-full" />
					</button>
				</div>
			</div>
			<div className="flex flex-col">
				<h4 className="text-lg font-bold text-text line-clamp-1">{skill.name}</h4>
				<h6 className="text-base font-light text-text-muted line-clamp-1">{skill.type}</h6>
				<p className="text-xs text-text-dim">Proficiency: {skill.proficiency}%</p>
			</div>
		</div>
	)
}

export default function Skill() {
	const [inputObj, setInputObj] = React.useState<SkillInput>(emptyInput)
	const [skills, setSkills] = React.useState<SkillItem[]>([])
	const [isLoading, setIsLoading] = React.useState(true)
	const [isSaving, setIsSaving] = React.useState(false)

	React.useEffect(() => {
		let isActive = true

		getAllSkills()
			.then((items) => {
				if (isActive) setSkills(items)
			})
			.catch((error: unknown) => {
				console.error('Failed to load skills:', error)
				if (isActive) window.alert('Unable to load skills.')
			})
			.finally(() => {
				if (isActive) setIsLoading(false)
			})

		return () => {
			isActive = false
		}
	}, [])

	function resetForm() {
		setInputObj(emptyInput)
	}

	async function upsertHandler(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault()

		const name = inputObj.name.trim()
		const proficiency = Number(inputObj.proficiency)
		if (!name || !skillTypes.some((type) => type === inputObj.type) || !inputObj.proficiency.trim()) {
			window.alert('Fill in all required fields.')
			return
		}
		if (!Number.isInteger(proficiency) || proficiency < 0 || proficiency > 100) {
			window.alert('Proficiency must be a whole number between 0 and 100.')
			return
		}

		const skillData = { name, proficiency, type: inputObj.type }

		setIsSaving(true)
		try {
			if (inputObj._id.trim()) {
				const updated = await updateSkill({ _id: inputObj._id.trim(), ...skillData })
				if (!updated) {
					window.alert('Skill not found. It may have already been deleted.')
					return
				}

				setSkills((current) => current.map((item) => item._id === updated._id ? updated : item))
				window.alert('Skill updated.')
			} else {
				const created = await createSkill(skillData)
				setSkills((current) => [created, ...current])
				window.alert('Skill created.')
			}

			resetForm()
		} catch (error) {
			console.error('Failed to save skill:', error)
			window.alert('Unable to save skill. Check the database connection and try again.')
		} finally {
			setIsSaving(false)
		}
	}

	async function deleteHandler(skill: SkillItem) {
		if (!window.confirm(`Delete "${skill.name}"?`)) return

		try {
			const deleted = await deleteSkill(skill._id)
			if (!deleted) {
				window.alert('Skill not found. It may have already been deleted.')
				return
			}

			setSkills((current) => current.filter((item) => item._id !== skill._id))
			if (inputObj._id === skill._id) resetForm()
			window.alert('Skill deleted.')
		} catch (error) {
			console.error('Failed to delete skill:', error)
			window.alert('Unable to delete skill. Check the database connection and try again.')
		}
	}

	return (
		<div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden">
			<form onSubmit={upsertHandler} className="bg-panel p-4 rounded-lg w-full flex flex-col gap-4">
				{inputObj._id && (
					<div className="flex flex-col gap-1">
						<label htmlFor="skill_id" className="text-text-muted uppercase text-sm">ID <span className="text-red-500">*</span></label>
						<input
							id="skill_id"
							disabled
							value={inputObj._id}
							className="outline-none bg-panel-2 border text-accent-2 border-border px-4 py-2 rounded-md"
						/>
					</div>
				)}
				<div className="flex gap-4 *:flex-1">
					<label htmlFor="skill_name" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
						<span>Name <span className="text-red-500">*</span></span>
						<input
							id="skill_name"
							required
							value={inputObj.name}
							onChange={(event) => setInputObj((current) => ({ ...current, name: event.target.value }))}
							className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
						/>
					</label>
					<label htmlFor="skill_proficiency" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
						<span>Proficiency (%) <span className="text-red-500">*</span></span>
						<input
							id="skill_proficiency"
							type="number"
							min={0}
							max={100}
							step={1}
							required
							value={inputObj.proficiency}
							onChange={(event) => setInputObj((current) => ({ ...current, proficiency: event.target.value }))}
							className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
						/>
					</label>
					<label htmlFor="skill_type" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
						<span>Type <span className="text-red-500">*</span></span>
						<select
							id="skill_type"
							required
							value={inputObj.type}
							onChange={(event) => setInputObj((current) => ({ ...current, type: event.target.value }))}
							className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
						>
							<option value="" disabled>Select a type</option>
							{skillTypes.map((type) => <option key={type} value={type}>{type}</option>)}
						</select>
					</label>
				</div>
				<div className="flex justify-end gap-4">
					<button type="button" className="button-secondary" onClick={resetForm}>Reset</button>
					<button type="submit" className="button-primary" disabled={isSaving}>
						{isSaving ? 'Saving...' : inputObj._id ? 'Update' : 'Create'}
					</button>
				</div>
			</form>
			<div className="w-full min-h-0 flex-1 overflow-y-auto overscroll-contain">
				<div className="grid grid-cols-2 content-start gap-4">
					{isLoading && <p className="col-span-2 text-sm text-text-dim">Loading skills...</p>}
					{!isLoading && skills.length === 0 && <p className="col-span-2 text-sm text-text-dim">No skills found.</p>}
					{skills.map((skill) => (
						<SkillCard
							key={skill._id}
							skill={skill}
							onUpdate={(item) => setInputObj({
								_id: item._id,
								name: item.name,
								proficiency: String(item.proficiency),
								type: item.type,
							})}
							onDelete={deleteHandler}
						/>
					))}
				</div>
			</div>
		</div>
	)
}
