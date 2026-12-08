
import { Router } from 'express'

import {
  register,
  login,
  getMe,
} from '../controllers/auth.controller.js'

import { validate } from '../middleware/validate.middleware.js'
import { authenticate } from '../middleware/auth.middleware.js'

import {
  registerSchema,
  loginSchema,
} from '../validators/auth.validator.js'

const router = Router()

// Register
router.post(
  '/register',
  validate(registerSchema),
  register
)

// Login
router.post(
  '/login',
  validate(loginSchema),
  login
)

// Current authenticated user
router.get(
  '/me',
  authenticate,
  getMe
)

export default router
