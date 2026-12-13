'use server'

import { readHomeSettings, type HomeSettingsData } from '@/lib/HomeSettings'

export async function getHomeSettings(): Promise<HomeSettingsData> {
	return readHomeSettings()
}
