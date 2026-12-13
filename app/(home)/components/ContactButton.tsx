'use client'

import { MdMailOutline } from 'react-icons/md'

export default function ContactButton() {
	return (
		<button
			type="button"
			className="button-primary"
			onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
		>
			<MdMailOutline className="large-icon" /> Contact Me
		</button>
	)
}
