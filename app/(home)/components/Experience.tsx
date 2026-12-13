import React from 'react'
import { PiPlus } from 'react-icons/pi'
import { connection } from 'next/server'
import { getAllExperiences } from '@/app/(home)/actions/ExperienceActions'
import { getAllAchivements } from '@/app/(home)/actions/AchivementActions'

export type ExperienceItem = {
    _id: string
    org: string
    role: string
    workMode: string
    workLocation: string
    startDate: Date
    endDate?: Date
    highlights: string[]
}

export type AchievementItem = {
    _id: string
    org: string
    title: string
    date: Date
    highlights: string[]
}

export default async function Experience() {
    await connection()
    const [experiences, achievements]: [ExperienceItem[], AchievementItem[]] = await Promise.all([
        getAllExperiences(),
        getAllAchivements(),
    ])

    return (
        <section id="experience" className="scroll-mt-24 w-full py-20 grid grid-cols-2 gap-10">
            <div className="flex flex-col gap-20">
                <div className="flex flex-col gap-4">
                    <h4 className="text-lg text-accent font-bold uppercase tracking-wide relative pl-7">
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-0.5 bg-accent" />
                        Experience
                    </h4>
                    <h2 className="text-4xl text-text font-semibold capitalize">Where I&apos;ve Worked.</h2>
                </div>
                <div className="flex flex-col gap-6 relative pl-8 overflow-hidden">
                    <span className="h-full w-0.5 absolute left-2 top-4 -translate-x-1/2 bg-border"></span>
                    {experiences.map((experience) => (
                        <div key={experience._id} className="flex flex-col gap-4 relative items-start">
                            <span className="w-4 h-4 border-2 bg-bg border-accent rounded-full absolute top-4 -translate-y-1/2 -left-8"></span>
                            <div className="flex flex-col gap-1">
                                <h2 className="text-xl leading-8 font-bold">{experience.role}</h2>
                                <div className="text-text-dim flex gap-2 items-center text-sm font-display">
                                    <h5>{experience.org}</h5>
                                    <span className="w-1 h-1 bg-text-dim rounded-full" />
                                    <h6>{experience.workMode} ({experience.workLocation})</h6>
                                </div>
                                <p className="text-accent-2 text-xs font-mono">
                                    {new Date(experience.startDate).getFullYear()} - {experience.endDate ? new Date(experience.endDate).getFullYear() : 'Present'}
                                </p>
                            </div>
                            <div className="flex flex-col text-sm">
                                {experience.highlights.map((highlight, index) => (
                                    <p key={`${experience._id}-${index}`} className="pl-5 relative">
                                        <PiPlus className="text-accent absolute left-0 top-1/2 -translate-y-1/2 small-icon" />
                                        {highlight}
                                    </p>
                                ))}
                            </div>
                        </div>
                    ))}
                    {experiences.length === 0 && <p className="text-sm text-text-dim">No experience items found.</p>}
                </div>
            </div>
            <div className="flex flex-col gap-20">
                <div className="flex flex-col gap-4">
                    <h4 className="text-lg text-accent font-bold uppercase tracking-wide relative pl-7">
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-0.5 bg-accent" />
                        Achievements
                    </h4>
                    <h2 className="text-4xl text-text font-semibold capitalize">What I&apos;ve Achieved.</h2>
                </div>
                <div className="flex flex-col gap-6 relative pl-8 overflow-hidden">
                    <span className="h-full w-0.5 absolute left-2 top-4 -translate-x-1/2 bg-border"></span>
                    {achievements.map((achievement) => (
                        <div key={achievement._id} className="flex flex-col gap-4 relative items-start">
                            <span className="w-4 h-4 border-2 bg-bg border-accent rounded-full absolute top-4 -translate-y-1/2 -left-8"></span>
                            <div className="flex flex-col gap-1">
                                <h2 className="text-xl leading-8 font-bold">{achievement.title}</h2>
                                <h5 className="text-text-dim text-sm font-display">{achievement.org}</h5>
                                <p className="text-accent-2 text-xs font-mono">
                                    {new Date(achievement.date).getFullYear()}
                                </p>
                            </div>
                            <div className="flex flex-col text-sm">
                                {achievement.highlights.map((highlight, index) => (
                                    <p key={`${achievement._id}-${index}`} className="pl-5 relative">
                                        <PiPlus className="text-accent absolute left-0 top-1/2 -translate-y-1/2 small-icon" />
                                        {highlight}
                                    </p>
                                ))}
                            </div>
                        </div>
                    ))}
                    {achievements.length === 0 && <p className="text-sm text-text-dim">No achievements found.</p>}
                </div>
            </div>
        </section>
    )
}
