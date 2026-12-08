
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'

import apiRoutes from './routes/api.routes.js'
import { notFound } from './middleware/notFound.middleware.js'
import { errorHandler } from './middleware/error.middleware.js'

const app = express()

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'OCAI Awards API is running',
    healthCheck: '/api/health',
  })
})

// Security headers
app.use(helmet())

// CORS configuration
const allowedOrigins = (
  process.env.CLIENT_URL || 'http://localhost:5173'
)
  .split(',')
  .map((origin) => origin.trim())

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(new Error('Origin not allowed by CORS'))
    },
    credentials: true,
  })
)

// Request logging
app.use(
  morgan(
    process.env.NODE_ENV === 'production'
      ? 'combined'
      : 'dev'
  )
)

// Request body parsing
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))

// API routes
app.use('/api', apiRoutes)

// Unknown routes
app.use(notFound)

// Centralized error handler
app.use(errorHandler)

export default app
