'use client'

import { getAllAchivements } from '@/app/(home)/actions/AchivementActions'
import React from 'react'
import { MdDelete, MdEdit } from 'react-icons/md'
import {
	createAchivement,
	deleteAchivement,
	updateAchivement,
} from '../actions/AchivementActions'

type AchievementItem = {
	_id: string
	org: string
	title: string
	date: Date
	highlights: string[]
}

type AchievementInput = {
	_id: string
	org: string
	title: string
	date: string
	highlights: string
}

const emptyInput: AchievementInput = {
	_id: '',
	org: '',
	title: '',
	date: '',
	highlights: '',
}

function normalizeAchievement(achievement: AchievementItem): AchievementItem {
	return { ...achievement, date: new Date(achievement.date) }
}

function AchievementCard({
	achievement,
	onUpdate,
	onDelete,
}: {
	achievement: AchievementItem
	onUpdate: (item: AchievementItem) => void
	onDelete: (item: AchievementItem) => void
}) {
	return (
		<div className="bg-bg-elev px-4 py-2 rounded-md flex flex-col gap-2">
			<div className="flex justify-between items-center">
				<span className="text-xs text-accent-2">{achievement._id}</span>
				<div className="flex gap-2">
					<MdEdit
						className="h-8 w-8 p-2 rounded-full bg-border cursor-pointer transition-all duration-300 ease-in-out hover:bg-orange-300"
						onClick={() => onUpdate(achievement)}
					/>
					<MdDelete
						className="h-8 w-8 p-2 rounded-full bg-border cursor-pointer transition-all duration-300 ease-in-out hover:bg-red-300"
						onClick={() => onDelete(achievement)}
					/>
				</div>
			</div>
			<div className="flex flex-col">
				<h4 className="text-lg font-bold text-text line-clamp-1">{achievement.title}</h4>
				<h6 className="text-base font-light text-text-muted line-clamp-1">{achievement.org}</h6>
				<p className="text-xs text-text-dim">{achievement.date.getFullYear()}</p>
			</div>
			<div className="flex flex-col">
				{achievement.highlights.map((highlight, index) => (
					<p key={`${achievement._id}-highlight-${index}`} className="text-sm font-normal line-clamp-1">
						{highlight}
					</p>
				))}
			</div>
		</div>
	)
}

export default function Achivement() {
	const [inputObj, setInputObj] = React.useState<AchievementInput>(emptyInput)
	const [achievements, setAchievements] = React.useState<AchievementItem[]>([])
	const [isLoading, setIsLoading] = React.useState(true)
	const [isSaving, setIsSaving] = React.useState(false)

	React.useEffect(() => {
		let isActive = true

		getAllAchivements()
			.then((items) => {
				if (isActive) setAchievements(items.map(normalizeAchievement))
			})
			.catch((error: unknown) => {
				console.error('Failed to load achievements:', error)
				if (isActive) window.alert('Unable to load achievements.')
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

		const highlights = inputObj.highlights
			.split('\n')
			.map((line) => line.trim())
			.filter(Boolean)

		if (!inputObj.org.trim() || !inputObj.title.trim() || !inputObj.date.trim() || highlights.length === 0) {
			window.alert('Fill in all required fields and add at least one highlight.')
			return
		}

		const date = new Date(inputObj.date)
		if (Number.isNaN(date.getTime())) {
			window.alert('Enter a valid date.')
			return
		}

		const achievementData = {
			org: inputObj.org.trim(),
			title: inputObj.title.trim(),
			date,
			highlights,
		}

		setIsSaving(true)
		try {
			if (inputObj._id.trim()) {
				const updated = await updateAchivement({ _id: inputObj._id.trim(), ...achievementData })
				if (!updated) {
					window.alert('Achievement not found. It may have already been deleted.')
					return
				}

				const normalized = normalizeAchievement(updated)
				setAchievements((current) => current.map((item) => item._id === normalized._id ? normalized : item))
				window.alert('Achievement updated.')
			} else {
				const created = normalizeAchievement(await createAchivement(achievementData))
				setAchievements((current) => [created, ...current])
				window.alert('Achievement created.')
			}

			resetForm()
		} catch (error) {
			console.error('Failed to save achievement:', error)
			window.alert('Unable to save achievement. Check the database connection and try again.')
		} finally {
			setIsSaving(false)
		}
	}

	async function deleteHandler(achievement: AchievementItem) {
		if (!window.confirm(`Delete "${achievement.title}"?`)) return

		try {
			const deleted = await deleteAchivement(achievement._id)
			if (!deleted) {
				window.alert('Achievement not found. It may have already been deleted.')
				return
			}

			setAchievements((current) => current.filter((item) => item._id !== achievement._id))
			if (inputObj._id === achievement._id) resetForm()
			window.alert('Achievement deleted.')
		} catch (error) {
			console.error('Failed to delete achievement:', error)
			window.alert('Unable to delete achievement. Check the database connection and try again.')
		}
	}

	return (
		<div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden">
			<form onSubmit={upsertHandler} className="bg-panel p-4 rounded-lg w-full flex flex-col gap-4">
				{inputObj._id && (
					<div className="flex flex-col gap-1">
						<label htmlFor="achievement_id" className="text-text-muted uppercase text-sm">ID <span className="text-red-500">*</span></label>
						<input
							id="achievement_id"
							disabled
							value={inputObj._id}
							className="outline-none bg-panel-2 border text-accent-2 border-border px-4 py-2 rounded-md"
						/>
					</div>
				)}
				<div className="flex gap-4 *:flex-1">
					<label htmlFor="achievement_title" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
						<span>Title <span className="text-red-500">*</span></span>
						<input
							id="achievement_title"
							required
							value={inputObj.title}
							onChange={(event) => setInputObj((current) => ({ ...current, title: event.target.value }))}
							className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
						/>
					</label>
					<label htmlFor="achievement_org" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
						<span>Organisation <span className="text-red-500">*</span></span>
						<input
							id="achievement_org"
							required
							autoComplete="organization"
							value={inputObj.org}
							onChange={(event) => setInputObj((current) => ({ ...current, org: event.target.value }))}
							className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
						/>
					</label>
					<label htmlFor="achievement_date" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
						<span>Date <span className="text-red-500">*</span></span>
						<input
							id="achievement_date"
							type="date"
							required
							value={inputObj.date}
							onChange={(event) => setInputObj((current) => ({ ...current, date: event.target.value }))}
							className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
						/>
					</label>
				</div>
				<label htmlFor="achievement_highlights" className="flex flex-col gap-1 text-text-muted uppercase text-sm">
					<span>Highlights (one per line) <span className="text-red-500">*</span></span>
					<textarea
						id="achievement_highlights"
						required
						rows={5}
						value={inputObj.highlights}
						onChange={(event) => setInputObj((current) => ({ ...current, highlights: event.target.value }))}
						className="outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors"
					/>
				</label>
				<div className="flex justify-end gap-4">
					<button type="button" className="button-secondary" onClick={resetForm}>Reset</button>
					<button type="submit" className="button-primary" disabled={isSaving}>
						{isSaving ? 'Saving...' : inputObj._id ? 'Update' : 'Create'}
					</button>
				</div>
			</form>
			<div className="w-full min-h-0 flex-1 overflow-y-auto overscroll-contain">
				<div className="grid grid-cols-2 content-start gap-4">
					{isLoading && <p className="col-span-2 text-sm text-text-dim">Loading achievements...</p>}
					{!isLoading && achievements.length === 0 && <p className="col-span-2 text-sm text-text-dim">No achievements found.</p>}
					{achievements.map((achievement) => (
						<AchievementCard
							key={achievement._id}
							achievement={achievement}
							onUpdate={(item) => setInputObj({
								_id: item._id,
								org: item.org,
								title: item.title,
								date: item.date.toISOString().split('T')[0],
								highlights: item.highlights.join('\n'),
							})}
							onDelete={deleteHandler}
						/>
					))}
				</div>
			</div>
		</div>
	)
}
