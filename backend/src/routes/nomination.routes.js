import { Router } from 'express'

import {
  createNomination,
  getMyNominations,
} from '../controllers/nomination.controller.js'

import {
  authenticate,
  authorizeRoles,
} from '../middleware/auth.middleware.js'

import { validate } from '../middleware/validate.middleware.js'

import {
  createNominationSchema,
} from '../validators/nomination.validator.js'

const router = Router()

router.use(authenticate, authorizeRoles('user'))

router.post(
  '/',
  validate(createNominationSchema),
  createNomination
)

router.get('/me', getMyNominations)

export default router
