import React from 'react'
import { connection } from 'next/server'
import { getAllSkills } from '@/app/(home)/actions/SkillActions'

type SkillItem = {
    _id: string
    type: string
    name: string
    proficiency: number
}

export default async function Skills() {
    await connection()
    const skills: SkillItem[] = await getAllSkills()
    const skillTypes = [...new Set(skills.map((skill) => skill.type))]

    return (
        <section id="skills" className="scroll-mt-24 w-full py-20 flex flex-col gap-20">
            <div className="flex flex-col gap-4">
                <h4 className="text-lg text-accent font-bold uppercase tracking-wide relative pl-7">
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-0.5 bg-accent" />
                    Skills
                </h4>
                <h2 className="text-4xl text-text font-semibold capitalize">What I Build With.</h2>
            </div>
            <div className="bg-panel grid grid-cols-4 rounded-xl overflow-hidden border divide-x divide-border border-border shadow-[0 20px 60px -20px rgba(0,0,0,0.6)]">
                {
                    skillTypes.map((type) => (
                        <div key={type} className='flex flex-col gap-6 p-3'>
                            <div className='py-2 border-b border-border text-accent-2'>
                                <h3>{type}</h3>
                            </div>
                            <div className='flex flex-col divide-y divide-border'>
                                {
                                    skills.filter((skill) => skill.type === type).map((item) => (
                                        <div key={item._id} className='flex justify-between items-center py-2'>
                                            <p>{item.name}</p>
                                            <SkillRing pct={item.proficiency} />
                                        </div>
                                    ))
                                }
                                {skills.length === 0 && <p className="col-span-4 p-3 text-sm text-text-dim">No skills found.</p>}
                            </div>
                        </div>
                    ))
                }
            </div>
        </section>
    )
}

function SkillRing({ pct }: { pct: number }) {
  const R = 15;
  const CIRC = 2 * Math.PI * R;
  const offset = CIRC - (pct / 100) * CIRC;
  const stroke = (pct >= 80) ? 'stroke-accent' : (pct >= 60) ? 'stroke-accent-2' : (pct >= 40) ? 'stroke-text-muted' : 'stroke-text-dim';

  return (
    <div className="relative h-10 aspect-square" style={{ '--circ': CIRC, '--offset': offset } as React.CSSProperties}>
      <svg viewBox="0 0 34 34" className="w-full h-full -rotate-90">
        <circle cx="17" cy="17" r={R} fill="none" strokeWidth={3} className="stroke-panel-2" />
        <circle
          cx="17" cy="17" r={R} fill="none" strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={CIRC}
          className={`animate-ring-fill ${stroke}`}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center font-mono text-xs text-text-muted">
        {pct}
      </div>
    </div>
  );
}
