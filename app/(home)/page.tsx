import About from "@/app/(home)/components/About";
import { getHomeSettings } from "@/app/(home)/actions/HomeActions";
import Certificates from "@/app/(home)/components/Certificates";
import Contact from "@/app/(home)/components/Contact";
import Experience from "@/app/(home)/components/Experience";
import Header from "@/app/(home)/components/Header";
import Hero from "@/app/(home)/components/Hero";
import Projects from "@/app/(home)/components/Projects";
import Skills from "@/app/(home)/components/Skills";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

async function CurrentYear() {
	await connection();
	return <>{new Date().getFullYear()}</>;
}

async function HomeIntroduction() {
	await connection();
	const settings = await getHomeSettings();
	return (
		<>
			<Hero settings={settings} />
			<About settings={settings} />
		</>
	)
}

async function ContactSection() {
	await connection();
	const settings = await getHomeSettings();
	return <Contact settings={settings} />
}

async function HeaderSection() {
	await connection();
	const settings = await getHomeSettings();
	return (
		<Header
			settings={{
				linkedinUrl: settings.linkedinUrl,
				githubUrl: settings.githubUrl,
				resumeFile: settings.resumeFile,
			}}
		/>
	)
}

export default function Portfolio(): React.JSX.Element {
	return (
		<>
			<Suspense fallback={null}><HeaderSection /></Suspense>
			<main className="max-w-7xl w-full mx-auto">
				<Suspense fallback={<div className="w-full min-h-screen" aria-busy="true" />}><HomeIntroduction /></Suspense>
				<Suspense fallback={<div className="w-full py-20" aria-busy="true" />}><Experience /></Suspense>
				<Suspense fallback={<div className="w-full py-20" aria-busy="true" />}><Projects /></Suspense>
				<Suspense fallback={<div className="w-full py-20" aria-busy="true" />}><Skills /></Suspense>
				<Suspense fallback={<div className="w-full py-20" aria-busy="true" />}>				<Suspense fallback={<div className="w-full py-20" aria-busy="true" />}><Certificates /></Suspense></Suspense>
				<Suspense fallback={<div className="w-full py-20" aria-busy="true" />}><ContactSection /></Suspense>
			</main>
			<footer className="w-full  border-t border-border">
				<div className="max-w-7xl mx-auto py-6 flex  items-center justify-between text-text-dim text-xs font-mono tracking-widest">
					<p>&copy; <Suspense fallback={null}><CurrentYear /></Suspense> <Link href="/" className="text-text hover:text-accent">Prasun Sarkar</Link> - All rights reserved.</p>
					<p>Designed & Developed by <Link href="/" className="text-text hover:text-accent">Prasun Sarkar</Link>.</p>
				</div>
			</footer>
		</>
	);
}