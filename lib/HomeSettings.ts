import 'server-only'
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

export type HomeSettingsData = {
	profileImage: string
	resumeFile: string
	contactEmail: string
	linkedinUrl: string
	githubUrl: string
	whatsappUrl: string
	description: string
	about: string
}

export const defaultHomeSettings: HomeSettingsData = {
	profileImage: '/images/dp.png',
	resumeFile: '',
	contactEmail: 'prasunsarkar.personal@gmail.com',
	linkedinUrl: '',
	githubUrl: '',
	whatsappUrl: '',
	description: '',
	about: '',
}

const settingsDirectory = path.join(process.cwd(), 'data')
const settingsPath = path.join(settingsDirectory, 'home-settings.json')
const settingsKeys = Object.keys(defaultHomeSettings) as (keyof HomeSettingsData)[]

function isHomeSettingsData(value: unknown): value is HomeSettingsData {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return false
	const record = value as Record<string, unknown>
	return settingsKeys.every((key) => typeof record[key] === 'string')
}

export async function readHomeSettings(): Promise<HomeSettingsData> {
	let contents: string
	try {
		contents = await readFile(settingsPath, 'utf8')
	} catch (error) {
		const isMissingFile = error instanceof Error && 'code' in error && error.code === 'ENOENT'
		if (isMissingFile) return { ...defaultHomeSettings }
		throw error
	}

	let settings: unknown
	try {
		const parsedSettings: unknown = JSON.parse(contents)
		if (
			parsedSettings &&
			typeof parsedSettings === 'object' &&
			!Array.isArray(parsedSettings) &&
			!Object.prototype.hasOwnProperty.call(parsedSettings, 'githubUrl')
		) {
			settings = { ...(parsedSettings as Record<string, unknown>), githubUrl: defaultHomeSettings.githubUrl }
		} else {
			settings = parsedSettings
		}
	} catch (error) {
		console.error('Home settings JSON could not be parsed:', error)
		throw new Error('The home settings file contains invalid JSON.')
	}
	if (!isHomeSettingsData(settings)) {
		throw new Error('The home settings file is missing required fields or contains invalid values.')
	}

	return settings
}

export async function writeHomeSettings(settings: HomeSettingsData): Promise<void> {
	const temporaryPath = path.join(settingsDirectory, `.home-settings-${randomUUID()}.tmp`)
	try {
		await mkdir(settingsDirectory, { recursive: true })
		await writeFile(temporaryPath, `${JSON.stringify(settings, null, 2)}\n`, { flag: 'wx' })
		await rename(temporaryPath, settingsPath)
	} catch (error) {
		try {
			await unlink(temporaryPath)
		} catch (cleanupError) {
			const isMissingFile = cleanupError instanceof Error && 'code' in cleanupError && cleanupError.code === 'ENOENT'
			if (!isMissingFile) console.error('Failed to clean up temporary home settings file:', cleanupError)
		}
		console.error('Failed to write home settings JSON:', error)
		throw new Error('Unable to save the home settings JSON file.')
	}
}
