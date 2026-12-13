"use client"
import Link from "next/link";
import React from "react";
import Experience from "./Experience";
import Achivement from "./Achivement";
import Skill from "./Skill";
import Project from "./Project";
import Certificate from "./Certificate";
import Home from "./Home";
import { logoutAdmin } from "../actions/AuthActions";

export default function AdminPanel(): React.JSX.Element {
	const [tab, setTab] = React.useState(0);
	const [currentYear, setCurrentYear] = React.useState<number | null>(null);

	React.useEffect(() => {
		const timer = window.setTimeout(() => setCurrentYear(new Date().getFullYear()), 0);
		return () => window.clearTimeout(timer);
	}, []);

	return (
		<>
			<header className={`w-full background-design border-b border-border py-4`}>
				<div className="max-w-7xl mx-auto flex justify-between items-center">
					<nav className="flex gap-5 text-sm font-semibold uppercase tracking-wide text-text-muted">
						<li className={`nav-link list-none ${tab === 0 && 'text-text font-bold decoration-accent'}`} onClick={() => setTab(0)}>Home</li>
						<li className={`nav-link list-none ${tab === 1 && 'text-text font-bold decoration-accent'}`} onClick={() => setTab(1)}>Experience</li>
						<li className={`nav-link list-none ${tab === 2 && 'text-text font-bold decoration-accent'}`} onClick={() => setTab(2)}>Achievements</li>
						<li className={`nav-link list-none ${tab === 3 && 'text-text font-bold decoration-accent'}`} onClick={() => setTab(3)}>Projects</li>
						<li className={`nav-link list-none ${tab === 4 && 'text-text font-bold decoration-accent'}`} onClick={() => setTab(4)}>Skills</li>
						<li className={`nav-link list-none ${tab === 5 && 'text-text font-bold decoration-accent'}`} onClick={() => setTab(5)}>Certificates</li>
					</nav>
					<form action={logoutAdmin}>
						<button type="submit" className="text-sm font-semibold text-text-muted hover:text-text cursor-pointer">Log out</button>
					</form>
				</div>
			</header>
			<main className="max-w-7xl w-full min-h-0 mx-auto py-4 overflow-hidden">
				{tab === 0 && <Home />}
				{tab === 1 && <Experience />}
				{tab === 2 && <Achivement />}
				{tab === 3 && <Project />}
				{tab === 4 && <Skill />}
				{tab === 5 && <Certificate />}
			</main>
			<footer className="w-full  border-t border-border">
				<div className="max-w-7xl mx-auto py-6 flex  items-center justify-between text-text-dim text-xs font-mono tracking-widest">
					<p>&copy; {currentYear ?? ''} <Link href="/" className="text-text hover:text-accent">Prasun Sarkar</Link> - All rights reserved.</p>
					<p>Designed & Developed by <Link href="/" className="text-text hover:text-accent">Prasun Sarkar</Link>.</p>
				</div>
			</footer>
		</>
	);
}
