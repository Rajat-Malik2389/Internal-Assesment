
import { Router } from 'express'
import { getPublicAwards } from '../controllers/award.controller.js'

const router = Router()

// GET /api/awards
router.get('/', getPublicAwards)

export default router
