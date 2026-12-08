
import { Router } from 'express'

import healthRoutes from './health.routes.js'
import authRoutes from './auth.routes.js'
import awardRoutes from './award.routes.js'
import nominationRoutes from './nomination.routes.js'
import adminRoutes from './admin.routes.js'

const router = Router()

router.use('/', healthRoutes)
router.use('/auth', authRoutes)
router.use('/awards', awardRoutes)
router.use('/nominations', nominationRoutes)
router.use('/admin', adminRoutes)

export default router
