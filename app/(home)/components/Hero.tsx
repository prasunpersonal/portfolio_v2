import Image from 'next/image'
import { MdDownload } from 'react-icons/md'
import type { HomeSettingsData } from '@/lib/HomeSettings'
import ContactButton from './ContactButton'
import HeroSkillls from './HeroSkillls'

export default function Hero({ settings }: { settings: HomeSettingsData }) {
	return (
		<section id="home" className="scroll-mt-24 min-h-screen w-full flex justify-between items-center gap-20 py-20">
			<div className="flex flex-col gap-6 max-w-2/3 w-full">
				<div className="flex flex-col gap-10">
					<div className="flex flex-col gap-4">
						<h4 className="text-lg text-accent font-bold uppercase tracking-wide relative pl-7">
							<span className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-0.5 bg-accent" />
							Open to work
						</h4>
						<div className="flex flex-col gap-2">
							<div className="flex flex-col">
								<h3 className="text-3xl text-text">Hello, I&apos;m</h3>
								<h1 className="text-6xl uppercase text-accent">Prasun Sarkar</h1>
							</div>
							<HeroSkillls />
						</div>
					</div>
					{settings.description && <p>{settings.description}</p>}
				</div>
				<div className="flex gap-4">
					<ContactButton />
					{settings.resumeFile && (
						<a href={settings.resumeFile} download className="button-secondary">
							<MdDownload className="large-icon" /> Download Resume
						</a>
					)}
				</div>
			</div>
			<div className="flex items-center justify-center max-w-1/3 w-full aspect-square">
				<div className="relative w-full h-full rounded-full overflow-hidden border-5 border-border bg-panel">
					<Image
						src={settings.profileImage}
						alt="Prasun Sarkar"
						fill
						sizes="(max-width: 768px) 100vw, 33vw"
						className="w-full h-auto object-cover"
					/>
				</div>
			</div>
		</section>
	)
}