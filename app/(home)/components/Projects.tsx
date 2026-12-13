import React from 'react'
import { connection } from 'next/server'
import { getAllProjects } from '@/app/(home)/actions/ProjectActions'
import ProjectList, { type ProjectItem } from './ProjectList'

export default async function Projects() {
    await connection()
    const records = await getAllProjects()
    const projects: ProjectItem[] = records.map((project) => ({
        _id: project._id,
        tite: project.tite,
        desc: project.desc,
		date: project.date,
        banner: project.banner,
        techStack: project.techStack,
        srcUrl: project.srcUrl,
        demoUrl: project.demoUrl,
    }))

    return (
        <section id="projects" className="scroll-mt-24 w-full py-20 flex flex-col gap-20">
            <div className="flex flex-col gap-4">
                <h4 className="text-lg text-accent font-bold uppercase tracking-wide relative pl-7">
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-0.5 bg-accent" />
                    Projects
                </h4>
                <h2 className="text-4xl text-text font-semibold capitalize">Things I&apos;ve Built.</h2>
            </div>
            <ProjectList projects={projects} />
        </section>
    )
}
