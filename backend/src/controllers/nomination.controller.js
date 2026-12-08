
import mongoose from 'mongoose'

import User from '../models/User.js'
import Award from '../models/Award.js'
import Nomination from '../models/Nomination.js'

const MAX_PAGE_SIZE = 100

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const getPagination = (req) => {
  const page = Number(req.query.page ?? 1)
  const limit = Number(req.query.limit ?? 10)

  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > MAX_PAGE_SIZE
  ) {
    return null
  }

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  }
}

const paginationResponse = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
  hasNextPage: page * limit < total,
  hasPreviousPage: page > 1,
})

// POST /api/nominations
export const createNomination = async (req, res, next) => {
  const session = await mongoose.startSession()

  let createdNomination

  try {
    const values = req.validatedBody

    await session.withTransaction(async () => {
      // Serialize nomination submissions belonging to this user.
      // Concurrent transactions for this user will conflict and retry.
      const lockResult = await User.updateOne(
        { _id: req.user._id },
        {
          $inc: { nominationVersion: 1 },
        },
        { session }
      )

      if (lockResult.matchedCount === 0) {
        const error = new Error('User account not found')
        error.statusCode = 404
        throw error
      }

      // Only active awards can receive nominations.
      const award = await Award.findOne({
        _id: values.awardId,
        status: 'Active',
      }).session(session)

      if (!award) {
        const error = new Error(
          'Award category not found or currently inactive'
        )
        error.statusCode = 404
        throw error
      }

      // Normalize category to avoid case-based duplicates.
      const categoryKey = award.category.trim().toLowerCase()

      // Get the distinct categories already used by this user.
      const existingCategories = await Nomination.distinct(
        'awardCategory',
        { nominatedBy: req.user._id }
      ).session(session)

      // Same category cannot be nominated twice.
      if (existingCategories.includes(categoryKey)) {
        const error = new Error(
          'You have already submitted a nomination in this award category'
        )
        error.statusCode = 409
        throw error
      }

      // Maximum two distinct categories per user.
      if (existingCategories.length >= 2) {
        const error = new Error(
          'You can nominate in a maximum of two distinct award categories'
        )
        error.statusCode = 409
        throw error
      }

      // Create nomination.
      const nomination = new Nomination({
        nominatedBy: req.user._id,

        award: award._id,
        awardTitle: award.title,
        awardCategory: categoryKey,

        nominationFor: values.nominationFor,

        nomineeName: values.nomineeName,
        ageGroup: values.ageGroup,

        mobile: values.mobile,
        email: values.email,

        socialMediaUrl: values.socialMediaUrl || '',
        biography: values.biography,

        guardian:
          values.ageGroup === '8-17'
            ? values.guardian
            : undefined,

        status: 'Pending',
      })

      await nomination.save({ session })

      createdNomination = nomination
    })

    return res.status(201).json({
      success: true,
      message: 'Nomination submitted successfully',
      data: {
        nomination: createdNomination,
      },
    })

  } catch (error) {
    if (
      error.statusCode === 409 ||
      error.statusCode === 404
    ) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      })
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate nomination is not allowed',
      })
    }

    next(error)

  } finally {
    await session.endSession()
  }
}

// GET /api/nominations/me
export const getMyNominations = async (req, res, next) => {
  try {
    const pagination = getPagination(req)

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pagination parameters',
      })
    }

    const status = String(req.query.status ?? 'All')
    const search = String(req.query.search ?? '').trim()

    if (
      !['All', 'Pending', 'Accepted', 'Rejected'].includes(status) ||
      search.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid nomination filters',
      })
    }

    const filter = {
      nominatedBy: req.user._id,
    }

    if (status !== 'All') {
      filter.status = status
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i')

      filter.$or = [
        { nominationId: regex },
        { nomineeName: regex },
        { awardTitle: regex },
        { awardCategory: regex },
      ]
    }

    const [nominations, total] = await Promise.all([
      Nomination.find(filter)
        .populate('award', 'title category')
        .sort({ createdAt: -1, _id: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),

      Nomination.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      message: 'Your nominations fetched successfully',
      data: {
        nominations,
        pagination: paginationResponse(
          pagination.page,
          pagination.limit,
          total
        ),
      },
    })

  } catch (error) {
    next(error)
  }
}

// GET /api/admin/nominations
export const getAllNominations = async (req, res, next) => {
  try {
    const pagination = getPagination(req)

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pagination parameters',
      })
    }

    const status = String(req.query.status ?? 'All')
    const category = String(req.query.category ?? '').trim()
    const search = String(req.query.search ?? '').trim()

    if (
      !['All', 'Pending', 'Accepted', 'Rejected'].includes(status) ||
      category.length > 80 ||
      search.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid nomination filters',
      })
    }

    const filter = {}

    if (status !== 'All') {
      filter.status = status
    }

    if (category && category !== 'All') {
      filter.awardCategory = category.toLowerCase()
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i')

      const matchingUsers = await User.find({
        $or: [
          { name: regex },
          { email: regex },
        ],
      }).select('_id')

      const matchingUserIds = matchingUsers.map(
        (user) => user._id
      )

      filter.$or = [
        { nominationId: regex },
        { nomineeName: regex },
        { email: regex },
        { awardTitle: regex },
        { awardCategory: regex },
        { nominatedBy: { $in: matchingUserIds } },
      ]
    }

    const [nominations, total] = await Promise.all([
      Nomination.find(filter)
        .populate('nominatedBy', 'name email')
        .populate('award', 'title category status')
        .populate('reviewedBy', 'name email')
        .sort({ createdAt: -1, _id: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),

      Nomination.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      message: 'Nominations fetched successfully',
      data: {
        nominations,
        pagination: paginationResponse(
          pagination.page,
          pagination.limit,
          total
        ),
      },
    })

  } catch (error) {
    next(error)
  }
}

// PATCH /api/admin/nominations/:id/status
export const updateNominationStatus = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid nomination ID',
      })
    }

    const nomination = await Nomination.findById(id)

    if (!nomination) {
      return res.status(404).json({
        success: false,
        message: 'Nomination not found',
      })
    }

    const { status, adminRemarks } = req.validatedBody

    if (status !== undefined) {
      nomination.status = status
      nomination.reviewedBy = req.user._id
      nomination.reviewedAt = new Date()
    }

    if (adminRemarks !== undefined) {
      nomination.adminRemarks = adminRemarks
    }

    await nomination.save()

    return res.status(200).json({
      success: true,
      message: 'Nomination updated successfully',
      data: {
        nomination,
      },
    })

  } catch (error) {
    next(error)
  }
}
