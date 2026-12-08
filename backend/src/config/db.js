import mongoose from 'mongoose'

const cache =
  globalThis.__ocaiMongoCache ||
  (globalThis.__ocaiMongoCache = { promise: null })

export const connectDB = async () => {
  const uri = process.env.MONGO_URI

  if (!uri) {
    throw new Error('MONGO_URI is missing from environment variables')
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }

  // Reconnect when the previous connection is disconnected.
  if (mongoose.connection.readyState !== 2) {
    cache.promise = null
  }

  if (!cache.promise) {
    const dbName = process.env.MONGO_DB_NAME || 'ocai_awards'

    cache.promise = mongoose.connect(uri, {
      dbName,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    })
      .then((connection) => {
        console.log(
          `MongoDB connected: ${connection.connection.host}/${connection.connection.name}`
        )
        return connection.connection
      })
      .catch((error) => {
        cache.promise = null
        console.error('MongoDB connection failed:', error.message)
        throw error
      })
  }

  return cache.promise
}
