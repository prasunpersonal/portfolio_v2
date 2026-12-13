"use client"
import Link from 'next/link';
import React from 'react'
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { MdDownload } from "react-icons/md";
import type { HomeSettingsData } from '@/lib/HomeSettings'

type HeaderLinks = Pick<HomeSettingsData, 'linkedinUrl' | 'githubUrl' | 'resumeFile'>

const sections = [
	{ id: 'home', label: 'Home' },
	{ id: 'about', label: 'About' },
	{ id: 'experience', label: 'Experience & Achievements' },
	{ id: 'projects', label: 'Projects' },
	{ id: 'skills', label: 'Skills' },
	{ id: 'certificates', label: 'Certificates' },
	{ id: 'contact', label: 'Contact' },
] as const

export default function Header({ settings }: { settings: HeaderLinks }) {
	const [isScrolled, setIsScrolled] = React.useState(false);
	const [activeSection, setActiveSection] = React.useState<string>('home');

	React.useEffect(() => {
		const updateScrollState = () => setIsScrolled(window.scrollY > 10)
		updateScrollState()
		window.addEventListener('scroll', updateScrollState, { passive: true })

		const observer = new IntersectionObserver((entries) => {
			const visibleSections = entries
				.filter((entry) => entry.isIntersecting)
				.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)

			if (visibleSections[0]) {
				setActiveSection(visibleSections[0].target.id)
			}
		}, {
			rootMargin: '-20% 0px -65% 0px',
			threshold: 0,
		})

		const pendingSections = new Set(sections.map(({ id }) => id))
		const domObserver = new MutationObserver(() => {
			for (const { id } of sections) {
				if (!pendingSections.has(id)) continue
				const section = document.getElementById(id)
				if (section) {
					observer.observe(section)
					pendingSections.delete(id)
				}
			}
			if (pendingSections.size === 0) domObserver.disconnect()
		})
		domObserver.observe(document.body, { childList: true, subtree: true })
		for (const { id } of sections) {
			const section = document.getElementById(id)
			if (section && pendingSections.has(id)) {
				observer.observe(section)
				pendingSections.delete(id)
			}
		}
		if (pendingSections.size === 0) domObserver.disconnect()

		return () => {
			window.removeEventListener('scroll', updateScrollState)
			observer.disconnect()
			domObserver.disconnect()
		}
	}, [])

	return (
		<header className={`w-full  fixed left-0 z-50 background-design border-b py-4 ${isScrolled ? "border-border shadow-2xs shadow-border" : "border-transparent"}`}>
			<div className="max-w-7xl mx-auto flex justify-between items-center">
				<nav aria-label="Page sections" className="flex gap-5 text-sm font-semibold uppercase tracking-wide text-text-muted">
					{sections.map(({ id, label }) => (
						<Link
							key={id}
							className={`nav-link ${activeSection === id ? 'text-text font-bold decoration-accent' : ''}`}
							href={`#${id}`}
							aria-current={activeSection === id ? 'location' : undefined}
							onClick={(event) => {
								event.preventDefault()
								setActiveSection(id)
								document.getElementById(id)?.scrollIntoView({
									behavior: 'smooth',
									block: 'start',
								})
							}}
						>
							{label}
						</Link>
					))}
				</nav>
				<nav aria-label="Social and download links" className="flex gap-3 text-sm font-semibold uppercase tracking-wide text-text-muted">
					{settings.linkedinUrl && (
						<a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="nav-icon">
							<FaLinkedinIn className="large-icon" />
						</a>
					)}
					{settings.githubUrl && (
						<a href={settings.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="nav-icon">
							<FaGithub className="large-icon" />
						</a>
					)}
					{settings.resumeFile && (
						<a href={settings.resumeFile} download className="nav-icon-txt">
							<MdDownload className="large-icon" /> Download Resume
						</a>
					)}
				</nav>
			</div>
		</header>
	)
}
