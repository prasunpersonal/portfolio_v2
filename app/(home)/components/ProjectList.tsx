'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { FaAngleDown } from 'react-icons/fa6'
import { MdArrowOutward, MdCode } from 'react-icons/md'
import MacWindow from './MacWindow'

export type ProjectItem = {
    _id: string
    tite: string
	date: Date
    desc: string
    banner: string
    techStack: string[]
    srcUrl: string
    demoUrl: string
}

function ProjectCard({ project }: { project: ProjectItem }) {
    return (
        <MacWindow hoverable heading={`~/projects/${project.tite}`}>
            <div className='w-full rounded-md overflow-hidden flex flex-col'>
                <div className='w-full aspect-video relative'>
                    <Image
                        src={project.banner}
                        alt={project.tite}
                        fill
                        unoptimized
                        className="w-full h-auto object-cover" />
                </div>
                <div className='p-4 flex flex-col gap-3'>
                    <h3 className='text-lg tracking-tight line-clamp-2'>{project.tite}</h3>
                    <p className='text-text-muted text-sm tracking-tight line-clamp-3'>{project.desc}</p>
                    <div className='flex gap-2 text-accent-2 font-mono font-bold text-xs items-center flex-wrap'>
                        {project.techStack.map((technology, index) => (
                            <span key={`${technology}-${index}`} className="inline-flex items-center gap-2">
                                {index > 0 && <span className='h-1 w-1 bg-text-muted rounded-full'></span>}
                                {technology}
                            </span>
                        ))}
                    </div>
                    <span className='w-full border-t border-border'></span>
                    <div className='flex gap-4 text-sm text-text-muted font-mono'>
                        {project.demoUrl && <Link href={project.demoUrl} target="_blank" rel="noopener noreferrer" className='hover:text-accent flex gap-1 items-center'><MdArrowOutward />Show Demo</Link>}
                        {project.srcUrl && <Link href={project.srcUrl} target="_blank" rel="noopener noreferrer" className='hover:text-accent flex gap-1 items-center'><MdCode />Source Code</Link>}
                    </div>
                </div>
            </div>
        </MacWindow>
    )
}

export default function ProjectList({ projects }: { projects: ProjectItem[] }) {
    const [showAll, setShowAll] = useState(false)
    const visibleProjects = showAll ? projects : projects.slice(0, 3)

    return (
        <div className='w-full flex flex-col gap-10'>
            <div className='grid grid-cols-3 gap-4'>
                {visibleProjects.map((project) => (
                    <ProjectCard key={project._id} project={project} />
                ))}
            </div>
            {projects.length === 0 && <p className="text-sm text-text-dim">No projects found.</p>}
            {projects.length > 3 && (
                <div className='w-full flex items-center justify-center'>
                    <button
                        type="button"
                        className="button-secondary rounded-full flex items-center gap-2"
                        onClick={() => setShowAll((current) => !current)}
                        aria-expanded={showAll}
                    >
                        {showAll ? 'Show Less' : 'Show All'}
                        <FaAngleDown className={`large-icon transition-transform ${showAll ? 'rotate-180' : ''}`} />
                    </button>
                </div>
            )}
        </div>
    )
}
