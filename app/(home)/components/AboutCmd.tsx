'use client'

import React from 'react'
import MacWindow from './MacWindow'

const BLINK_MS:number = 250;
const BLINKS_BEFORE_TYPE:number = 3;
const BLINKS_BEFORE_OUTPUT:number = 2;
const TYPE_MS:number = 55;
const INITIAL_DELAY:number = 400; 
const WORDS:string[] = ['whoami', 'ls ./strengths', 'cat ./experience.txt', './lookingfor.sh', 'clear']

export default function AboutCmd() {
    const [line, setLine] = React.useState(0);
    const [typed, setTyped] = React.useState("");
    const [prompt, setPrompt] = React.useState(false);
    const [cursorP, setCursorP] = React.useState(false);
    const [cursorO, setCursorO] = React.useState(false);

    React.useEffect(() => {
        const extraDelay:number = line === WORDS.length - 1 ? 3000 : 0;
        const cbd:number = BLINKS_BEFORE_TYPE * BLINK_MS + extraDelay
        const obd:number = BLINKS_BEFORE_OUTPUT * BLINK_MS
        const typingTime:number = (WORDS[line]?.length || 0) * TYPE_MS
        let typeInterval:NodeJS.Timeout;

        const t1 = setTimeout(() => {
            setPrompt(true)
            setCursorP(true)
        }, INITIAL_DELAY)
        const t2 = setTimeout(() => {
            typeInterval = setInterval(() => setTyped(t => WORDS[line].substring(0, t.length+1)), TYPE_MS)
        }, INITIAL_DELAY + cbd);
        const t3 = setTimeout (() => {
            setCursorP(false)
            setCursorO(true)
        }, INITIAL_DELAY + cbd + typingTime)
        const t4 = setTimeout(() => {
            setLine(l => (l+1) % WORDS.length)
            setPrompt(false)
            setTyped("")
            setCursorO(false)
        }, INITIAL_DELAY + cbd + typingTime + obd)

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
            clearTimeout(t3);
            clearTimeout(t4);
            clearInterval(typeInterval);
        }

    }, [line])

    return (
        <MacWindow heading="prasun@portfolio ~ zsh">
            <div className="flex flex-col gap-3 text-sm font-mono leading-5 p-4">
                <div className="flex flex-col gap-0.5">
                    <p className="flex items-center gap-2">
                        <span className={`text-accent ${line > 0 || (line === 0 && prompt) ? 'visible' : 'invisible'}`}>prasun@portfolio:~$</span> 
                        <span className={`tracking-wider relative min-h-5`}>{line > 0 ? WORDS[0] : (line === 0) ? typed : ''} <span className={`absolute top-0 right-0 h-full border border-transparent ${line === 0 && cursorP ? 'animate-cursor' : ''}`}></span></span>
                    </p>
                    <p className={`text-text-muted relative min-h-5`}><span className={`absolute top-0 left-0 h-5 border border-transparent ${line === 0 && cursorO ? 'animate-cursor' : ''}`}></span><span className={`${line > 0 ? 'visible' : 'invisible'}`}>Prasun Sarkar - Software Developer</span></p>
                </div>
                <div className="flex flex-col gap-0.5">
                    <p className="flex items-center gap-2">
                        <span className={`text-accent ${line > 1 || (line === 1 && prompt) ? 'visible' : 'invisible'}`}>prasun@portfolio:~$</span> 
                        <span className={`tracking-wider relative min-h-5`}>{line > 1 ? WORDS[1] : (line === 1) ? typed : ''} <span className={`absolute top-0 right-0 h-full border border-transparent ${line === 1 && cursorP ? 'animate-cursor' : ''}`}></span></span>
                    </p>
                    <p className={`text-text-muted relative min-h-5`}><span className={`absolute top-0 left-0 h-5 border border-transparent ${line === 1 && cursorO ? 'animate-cursor' : ''}`}></span><span className={`text-accent-2 whitespace-pre-wrap ${line > 1 ? 'visible' : 'invisible'}`}>Android.dev   Web.dev   Backend.dev   APIs.dev   ETL.dev   Cloud.dev.deploy</span></p>
                </div>
                <div className="flex flex-col gap-0.5">
                    <p className="flex items-center gap-2">
                        <span className={`text-accent ${line > 2 || (line === 2 && prompt) ? 'visible' : 'invisible'}`}>prasun@portfolio:~$</span> 
                        <span className={`tracking-wider relative min-h-5`}>{line > 2 ? WORDS[2] : (line === 2) ? typed : ''} <span className={`absolute top-0 right-0 h-full border border-transparent ${line === 2 && cursorP ? 'animate-cursor' : ''}`}></span></span>
                    </p>
                    <p className={`text-text-muted relative min-h-5`}><span className={`absolute top-0 left-0 h-5 border border-transparent ${line === 2 && cursorO ? 'animate-cursor' : ''}`}></span><span className={`${line > 2 ? 'visible' : 'invisible'}`}>2 years @Accenture Solutions PVT LTD</span> </p>
                </div>
                <div className="flex flex-col gap-0.5">
                    <p className="flex items-center gap-2">
                        <span className={`text-accent ${line > 3 || (line === 3 && prompt) ? 'visible' : 'invisible'}`}>prasun@portfolio:~$</span> 
                        <span className={`tracking-wider relative min-h-5`}>{line > 3 ? WORDS[3] : (line === 3) ? typed : ''} <span className={`absolute top-0 right-0 h-full border border-transparent ${line === 3 && cursorP ? 'animate-cursor' : ''}`}></span></span>
                    </p>
                    <p className={`text-text-muted relative min-h-5`}><span className={`absolute top-0 left-0 h-5 border border-transparent ${line === 3 && cursorO ? 'animate-cursor' : ''}`}></span><span className={`${line > 3 ? 'visible' : 'invisible'}`}>Actively Looking for Remote/Hybrid Opportunities</span> </p>
                </div>
                <div className="flex flex-col gap-0.5">
                    <p className="flex items-center gap-2">
                        <span className={`text-accent ${line > 4 || (line === 4 && prompt) ? 'visible' : 'invisible'}`}>prasun@portfolio:~$</span> 
                        <span className={`tracking-wider relative min-h-5`}>{line > 4 ? WORDS[4] : (line === 4) ? typed : ''} <span className={`absolute top-0 right-0 h-full border border-transparent ${line === 4 && cursorP ? 'animate-cursor' : ''}`}></span></span>
                    </p>
                    <p className={`text-text-muted relative min-h-5`}><span className={`absolute top-0 left-0 h-5 border border-transparent ${line === 4 && cursorO ? 'animate-cursor' : ''}`}></span></p>
                </div>
            </div>

        </MacWindow>
    )
}
