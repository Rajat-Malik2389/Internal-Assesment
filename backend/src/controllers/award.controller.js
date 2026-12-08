
import mongoose from 'mongoose'
import Award from '../models/Award.js'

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

const buildSearchFilter = (search) => {
  if (!search) return {}

  const regex = new RegExp(escapeRegex(search), 'i')

  return {
    $or: [
      { title: regex },
      { category: regex },
      { description: regex },
      { eligibility: regex },
    ],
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

// GET /api/awards
// Public: only active awards.
export const getPublicAwards = async (req, res, next) => {
  try {
    const pagination = getPagination(req)

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pagination parameters',
      })
    }

    const search = String(req.query.search ?? '').trim()
    const category = String(req.query.category ?? '').trim()

    if (search.length > 100 || category.length > 80) {
      return res.status(400).json({
        success: false,
        message: 'Search or category filter is too long',
      })
    }

    const filter = {
      status: 'Active',
      ...buildSearchFilter(search),
    }

    if (category && category !== 'All') {
      filter.category = category
    }

    const [awards, total] = await Promise.all([
      Award.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),

      Award.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      message: 'Awards fetched successfully',
      data: {
        awards,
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

// GET /api/admin/awards
// Admin: active and inactive awards.
export const getAdminAwards = async (req, res, next) => {
  try {
    const pagination = getPagination(req)

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pagination parameters',
      })
    }

    const search = String(req.query.search ?? '').trim()
    const category = String(req.query.category ?? '').trim()
    const status = String(req.query.status ?? 'All')

    if (
      search.length > 100 ||
      category.length > 80 ||
      !['All', 'Active', 'Inactive'].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid award filters',
      })
    }

    const filter = {
      ...buildSearchFilter(search),
    }

    if (category && category !== 'All') {
      filter.category = category
    }

    if (status !== 'All') {
      filter.status = status
    }

    const [awards, total] = await Promise.all([
      Award.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),

      Award.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      message: 'Admin awards fetched successfully',
      data: {
        awards,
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

// POST /api/admin/awards
export const createAward = async (req, res, next) => {
  try {
    const award = await Award.create({
      ...req.validatedBody,
      createdBy: req.user._id,
    })

    return res.status(201).json({
      success: true,
      message: 'Award created successfully',
      data: {
        award,
      },
    })
  } catch (error) {
    next(error)
  }
}

// PATCH /api/admin/awards/:id
export const updateAward = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid award ID',
      })
    }

    const award = await Award.findById(id)

    if (!award) {
      return res.status(404).json({
        success: false,
        message: 'Award not found',
      })
    }

    Object.assign(award, req.validatedBody)

    await award.save()

    return res.status(200).json({
      success: true,
      message: 'Award updated successfully',
      data: {
        award,
      },
    })
  } catch (error) {
    next(error)
  }
}
