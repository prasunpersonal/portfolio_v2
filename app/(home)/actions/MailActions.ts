'use server'
import nodemailer from 'nodemailer';
import { readHomeSettings } from '@/lib/HomeSettings';

const EMAIL_PATTERN:RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function sendContactMail(name: string, email: string, company: string, message: string): Promise<string> {
	if (!name) return "Name is required!";
	if (!email) return "Email is required!";
	if (!EMAIL_PATTERN.test(email)) return "Invalid email!";
	if (!message) return "Message is required!";

	try {
		const settings = await readHomeSettings();
		await nodemailer.createTransport({
			service: 'gmail',
			auth: {
				user: process.env.GMAIL_ADDRESS,
				pass: process.env.GMAIL_PASSWORD,
			},
		}).sendMail({
			from: `"Portfolio Contact" <${process.env.GMAIL_ADDRESS}>`,
			to: settings.contactEmail,
			replyTo: `"${name}" <${email}>`,
			subject: `Portfolio Contact | ${name} | ${company}`,
			text: message,
		});

		return "Mail sent successfully!";
	} catch (error) {
		console.error(error);
		return "Failed to send mail.";
	}
}