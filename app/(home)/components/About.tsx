import React from 'react'
import type { HomeSettingsData } from '@/lib/HomeSettings'
import AboutCmd from './AboutCmd';

export default function About({ settings }: { settings: HomeSettingsData }) {
	const paragraphs = settings.about.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean)

	return (
		<section id="about" className="scroll-mt-24 w-full py-20 flex flex-col gap-20">
			<div className="flex flex-col gap-4">
				<h4 className="text-lg text-accent font-bold uppercase tracking-wide relative pl-7">
					<span className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-0.5 bg-accent" />
					About Me
				</h4>
				<h2 className="text-4xl text-text font-semibold capitalize">A little about how I work.</h2>
			</div>
			<div className="w-full grid grid-cols-3">
				<div className="col-span-2 flex flex-col gap-4 text-text-muted font-body pr-20 text-justify">
					{paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
				</div>
				<AboutCmd />
			</div>
		</section>
	)
}
