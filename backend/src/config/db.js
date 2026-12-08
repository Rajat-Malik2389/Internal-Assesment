
import mongoose from 'mongoose'

export const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from environment variables')
    }

    const dbName = process.env.MONGO_DB_NAME || 'ocai_awards'

    const connection = await mongoose.connect(
      process.env.MONGO_URI,
      {
        dbName,
      }
    )

    console.log(
      `MongoDB connected: ${connection.connection.host}/${connection.connection.name}`
    )

  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
    throw error
  }
}
