'use client'
import { sendContactMail } from '@/app/(home)/actions/MailActions'
import type { HomeSettingsData } from '@/lib/HomeSettings'
import React from 'react'
import { FaLinkedinIn, FaRegEnvelope, FaWhatsapp } from 'react-icons/fa6'

export default function Contact({ settings }: { settings: HomeSettingsData }) {
    const [name, setName] = React.useState('');
    const [email, setEmail] = React.useState('');
    const [company, setCompany] = React.useState('');
    const [message, setMessage] = React.useState('');
    const [response, setResponse] = React.useState<{ message: string; ok: boolean } | null>(null);
    const [sending, setSending] = React.useState(false);

    const mailHandeler = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSending(true);
        setResponse(null);
        try {
            const result = await sendContactMail(name, email, company, message);
            setResponse({ message: result, ok: result === 'Mail sent successfully!' });
        } catch (error) {
            console.error('Failed to submit contact form:', error);
            setResponse({ message: 'Failed to send mail. Please try again.', ok: false });
        } finally {
            setSending(false);
        }
    }

    return (
        <section id="contact" className="scroll-mt-24 w-full py-20 flex flex-col gap-20">
            <div className="flex flex-col gap-4">
                <h4 className="text-lg text-accent font-bold uppercase tracking-wide relative pl-7">
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-0.5 bg-accent" />
                    Contact Me
                </h4>
                <h2 className="text-4xl text-text font-semibold capitalize">Let&apos;s talk about your team.</h2>
            </div>
            <div className='rounded-xl border border-border shadow-[0 20px 60px -20px rgba(0,0,0,0.6)] overflow-hidden grid grid-cols-5'>
                <div className='bg-bg-elev border-r border-border px-8 py-10 col-span-2 w-full flex flex-col gap-10'>
                    <div className='flex flex-col gap-4'>
                        <h3 className='text-2xl'>Get in touch</h3>
                        <p className='text-text-muted'>I&apos;m currently open to any Software developement roles. Fill out the form or reach me directly — I usually reply within a day.</p>
                    </div>
                    <div className='flex flex-col gap-4 '>
                        <a href={`mailto:${settings.contactEmail}`} className='flex gap-3 items-center hover:text-accent transition-colors ease-in-out duration-300'><FaRegEnvelope className='h-4 w-4 text-accent' /> {settings.contactEmail}</a>
                        {settings.linkedinUrl && <>
                            <hr className='text-border' />
                            <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer" className='flex gap-3 items-center hover:text-accent transition-colors ease-in-out duration-300'><FaLinkedinIn className='h-4 w-4 text-accent' /> LinkedIn</a>
                        </>}
                        {settings.whatsappUrl && <>
                            <hr className='text-border' />
                            <a href={settings.whatsappUrl} target="_blank" rel="noopener noreferrer" className='flex gap-3 items-center hover:text-accent transition-colors ease-in-out duration-300'><FaWhatsapp className='h-4 w-4 text-accent' /> WhatsApp</a>
                        </>}
                    </div>
                </div>
                <form onSubmit={mailHandeler} aria-busy={sending} className='bg-panel px-8 py-10 col-span-3 w-full flex flex-col gap-4'>
                    <div className='flex flex-col gap-1'>
                        <label htmlFor="usr_name" className='text-text-muted uppercase text-sm'>Name <span className='text-red-500'>*</span></label>
                        <input  type="text" 
                                name="name" 
                                id="usr_name" 
                                required 
                                autoComplete="name" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className='outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors ease-in-out duration-300' />
                    </div>
                    <div className='flex flex-col gap-1'>
                        <label htmlFor="usr_email" className='text-text-muted uppercase text-sm'>Email <span className='text-red-500'>*</span></label>
                        <input  type="email" 
                                name="email" 
                                id="usr_email" 
                                required 
                                autoComplete="email" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className='outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors ease-in-out duration-300' />
                    </div>
                    <div className='flex flex-col gap-1'>
                        <label htmlFor="usr_company" className='text-text-muted uppercase text-sm'>Company Name</label>
                        <input  type="text" 
                                name="company" 
                                id="usr_company" 
                                value={company}
                                onChange={(e) => setCompany(e.target.value)}
                                className='outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors ease-in-out duration-300' />
                    </div>
                    <div className='flex flex-col gap-1'>
                        <label htmlFor="usr_msg" className='text-text-muted uppercase text-sm'>Message <span className='text-red-500'>*</span></label>
                        <textarea   rows={5} 
                                    name="messege" 
                                    id="usr_msg" 
                                    required 
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    className='outline-none bg-panel-2 border border-border px-4 py-2 rounded-md focus:border-accent transition-colors ease-in-out duration-300' />
                    </div>
                    <div className='flex justify-end'>
                        <button type="submit" className="button-primary" disabled={sending}>
                            {sending ? 'Sending...' : 'Submit'}
                        </button>
                    </div>
                    {response && (
                        <p
                            role={response.ok ? 'status' : 'alert'}
                            className={response.ok ? 'text-sm text-accent' : 'text-sm text-red-500'}
                        >
                            {response.message}
                        </p>
                    )}
                </form>
            </div>
        </section>
    )
}
