import { Router } from 'express'

import {
  getDashboard,
  getAdminUsers,
  getAdminUserById,
} from '../controllers/admin.controller.js'

import {
  getAdminAwards,
  createAward,
  updateAward,
} from '../controllers/award.controller.js'

import {
  getAllNominations,
  updateNominationStatus,
} from '../controllers/nomination.controller.js'

import {
  authenticate,
  authorizeRoles,
} from '../middleware/auth.middleware.js'

import { validate } from '../middleware/validate.middleware.js'

import {
  createAwardSchema,
  updateAwardSchema,
} from '../validators/award.validator.js'

import {
  updateNominationStatusSchema,
} from '../validators/nomination.validator.js'

const router = Router()

router.use(authenticate, authorizeRoles('admin'))

router.get('/dashboard', getDashboard)

router.get('/users', getAdminUsers)
router.get('/users/:id', getAdminUserById)

router.get('/awards', getAdminAwards)

router.post(
  '/awards',
  validate(createAwardSchema),
  createAward
)

router.patch(
  '/awards/:id',
  validate(updateAwardSchema),
  updateAward
)

router.get('/nominations', getAllNominations)

router.patch(
  '/nominations/:id/status',
  validate(updateNominationStatusSchema),
  updateNominationStatus
)

export default router
