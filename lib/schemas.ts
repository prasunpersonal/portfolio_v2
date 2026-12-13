import 'server-only'
import mongoose, { Schema } from 'mongoose'

const ExperienceSchema = new Schema({
	org: { type: String, required: true },
	role: { type: String, required: true },
	workMode: { type: String, required: true },
	workLocation: { type: String, required: true },
	startDate: { type: Date, required: true },
	endDate: { type: Date, required: false },
	highlights: { type: [String], required: true }
}, { timestamps: true });

const AchivementSchema = new Schema({
	org: { type: String, required: true },
	title: { type: String, required: true },
	date: { type: Date, required: true },
	highlights: { type: [String], required: true }
}, { timestamps: true });

const ProjectSchema = new Schema({
	tite: { type: String, required: true },
	desc: { type: String, required: true },
	date: { type: Date, required: true },
	banner: { type: String, required: true },
	techStack: { type: [String], required: true },
	srcUrl: { type: String, required: true },
	demoUrl: { type: String, required: true }
}, { timestamps: true });

const SkillSchema = new Schema({
	name: { type: String, required: true },
	proficiency: { type: Number, required: true },
	type: { type: String, required: true },
}, { timestamps: true });

const CertificateSchema = new Schema({
	tite: { type: String, required: true },
	org: { type: String, required: true },
	banner: { type: String, required: true },
	date: { type: Date, required: true },
	url: { type: String, required: false }
}, { timestamps: true });

const AdminOtpChallengeSchema = new Schema({
	_id: { type: String, required: true },
	codeHash: String,
	expiresAt: Date,
	sentAt: { type: Date, required: true },
	attempts: { type: Number, required: true, default: 0 },
}, { collection: 'adminotpchallenges' });

AdminOtpChallengeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Experience = mongoose.models.Experience ?? mongoose.model('Experience', ExperienceSchema);
export const Achivement = mongoose.models.Achivement ?? mongoose.model('Achivement', AchivementSchema);
export const Project = mongoose.models.Project ?? mongoose.model('Project', ProjectSchema);
export const Skill = mongoose.models.Skill ?? mongoose.model('Skill', SkillSchema);
export const Certificate = mongoose.models.Certificate ?? mongoose.model('Certificate', CertificateSchema);
export const AdminOtpChallenge = mongoose.models.AdminOtpChallenge
	?? mongoose.model('AdminOtpChallenge', AdminOtpChallengeSchema);