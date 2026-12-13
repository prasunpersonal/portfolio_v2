'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { MdArrowBack, MdArrowForward, MdArrowOutward } from 'react-icons/md'

export type CertificateItem = {
    _id: string
    tite: string
    org: string
    banner: string
    date: string
    url?: string
}

type CertificateCarouselProps = {
    certificates: CertificateItem[]
}

function CertificateCard({ certificate }: { certificate: CertificateItem }) {
    return (
        <div className="bg-panel border border-border rounded-xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] flex flex-col w-full overflow-hidden">
            <div className="w-full aspect-4/3 relative">
                <Image
                    src={certificate.banner}
                    alt={certificate.tite}
                    fill
                    unoptimized
                    className="object-cover"
                />
            </div>
            <div className="p-4 flex flex-col gap-2">
                <div className="flex flex-col gap-0.5">
                    <h3 className="text-lg tracking-tight line-clamp-2">{certificate.tite}</h3>
                    <p className="text-text-muted tracking-tight line-clamp-3 font-medium">{certificate.org}</p>
                </div>
                <div className="flex justify-between items-center font-mono text-sm text-text-dim">
                    <p>{new Date(certificate.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })}</p>
                    {certificate.url && (
                        <Link href={certificate.url} target="_blank" rel="noopener noreferrer" className="flex gap-1 items-center text-accent hover:underline">
                            Verify <MdArrowOutward />
                        </Link>
                    )}
                </div>
            </div>
        </div>
    )
}

export default function CertificateCarousel({ certificates }: CertificateCarouselProps) {
    const [activeIndex, setActiveIndex] = useState(0)
    const count = certificates.length

    useEffect(() => {
        if (count < 4) return

        const timer = window.setInterval(() => {
            setActiveIndex((index) => (index + 1) % count)
        }, 4000)

        return () => window.clearInterval(timer)
    }, [count])

    function move(direction: -1 | 1) {
        setActiveIndex((index) => (index + direction + count) % count)
    }

    if (count === 0) {
        return <p className="text-sm text-text-dim">No certificates found.</p>
    }

    if (count < 4) {
        return (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {certificates.map((certificate) => (
                    <CertificateCard key={certificate._id} certificate={certificate} />
                ))}
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-8">
            <div className="relative h-108 overflow-hidden sm:h-128" aria-live="polite">
                {certificates.map((certificate, index) => {
                    let offset = index - activeIndex
                    if (count > 2) {
                        if (offset > count / 2) offset -= count
                        if (offset < -count / 2) offset += count
                    }

                    const visible = Math.abs(offset) <= 1
                    const position = offset === 0
                        ? 'center'
                        : offset === -1
                            ? 'left'
                            : offset === 1
                                ? 'right'
                                : offset < 0
                                    ? 'hidden-left'
                                    : 'hidden-right'

                    return (
                        <article
                            key={certificate._id}
                            aria-hidden={!visible}
                            inert={!visible}
                            data-position={position}
                            className="certificate-slide absolute left-1/2 top-1/2 w-[76%] sm:w-[52%]"
                            style={{ zIndex: offset === 0 ? 2 : 1 }}
                        >
                            <CertificateCard certificate={certificate} />
                        </article>
                    )
                })}
            </div>

            {count > 1 && (
                <div className="flex items-center justify-center gap-4">
                    <button
                        type="button"
                        onClick={() => move(-1)}
                        aria-label="Previous certificate"
                        className="button-secondary rounded-full p-2"
                    >
                        <MdArrowBack />
                    </button>
                    <div className="flex items-center gap-2" aria-label="Certificate slides">
                        {certificates.map((certificate, index) => (
                            <button
                                key={certificate._id}
                                type="button"
                                onClick={() => setActiveIndex(index)}
                                aria-label={`Go to certificate ${index + 1}`}
                                aria-current={index === activeIndex ? 'true' : undefined}
                                className={`h-2.5 rounded-full transition-all duration-300 ${index === activeIndex ? 'w-6 bg-accent' : 'w-2.5 bg-border hover:bg-accent-2'}`}
                            />
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={() => move(1)}
                        aria-label="Next certificate"
                        className="button-secondary rounded-full p-2"
                    >
                        <MdArrowForward />
                    </button>
                </div>
            )}
        </div>
    )
}
