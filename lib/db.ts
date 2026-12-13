import 'server-only'
import mongoose from 'mongoose'

type MongooseCache = {
	conn: typeof mongoose | null
	promise: Promise<typeof mongoose> | null
}

const globalForMongoose = globalThis as typeof globalThis & {
	mongooseCache?: MongooseCache
}

const cached = (globalForMongoose.mongooseCache ??= {
	conn: null,
	promise: null,
})

export async function connectDB() {
	if (cached.conn) return cached.conn

	cached.promise ??= mongoose.connect(process.env.MONGODB_HOST!, {
		dbName: process.env.MONGODB_DATABASE!,
		user: process.env.MONGODB_USERNAME!,
		pass: process.env.MONGODB_PASSWORD!,
	})

	try {
		cached.conn = await cached.promise
	} catch (error) {
		cached.promise = null
		throw error
	}

	return cached.conn
}