'use client'
import React from 'react'

export default function HeroSkillls() {
    const [idx, setIdx] = React.useState(0)

    React.useEffect(() => {
        const ivl = setInterval(() => setIdx(i => (i+1)%3), 2500)

        return () => {
            clearInterval(ivl)
        }
    }, [])

    return (
        <div className="flex gap-3 text-base items-center uppercase tracking-wide text-text-muted font-medium ">
            <h6 className={`transition-colors ease-in-out duration-300 underline decoration-2 underline-offset-6 ${idx === 0 ? 'text-accent-2 decoration-accent-2' : 'text-text-muted decoration-transparent'}`}>Android Developer</h6>
            <span className="w-1.5 h-1.5 bg-text-dim rounded-full" />
            <h6 className={`transition-colors ease-in-out duration-300 underline decoration-2 underline-offset-6 ${idx === 1 ? 'text-accent-2 decoration-accent-2' : 'text-text-muted decoration-transparent'}`}>Web Developer</h6>
            <span className="w-1.5 h-1.5 bg-text-dim rounded-full" />
            <h6 className={`transition-colors ease-in-out duration-300 underline decoration-2 underline-offset-6 ${idx === 2 ? 'text-accent-2 decoration-accent-2' : 'text-text-muted decoration-transparent'}`}>Full-Stack Developer</h6>
        </div>
    )
}
