
import mongoose from 'mongoose'
import { userListQuerySchema } from '../validators/user.validator.js'


import User from '../models/User.js'
import Nomination from '../models/Nomination.js'

// GET /api/admin/dashboard
export const getDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalNominations,
      pending,
      accepted,
      rejected,
      recentNominations,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),

      Nomination.countDocuments(),

      Nomination.countDocuments({ status: 'Pending' }),

      Nomination.countDocuments({ status: 'Accepted' }),

      Nomination.countDocuments({ status: 'Rejected' }),

      Nomination.find()
        .select(
          'nominationId nomineeName awardTitle awardCategory status createdAt nominatedBy'
        )
        .populate('nominatedBy', 'name email')
        .sort({ createdAt: -1, _id: -1 })
        .limit(5)
        .lean(),
    ])

    return res.status(200).json({
      success: true,
      message: 'Dashboard statistics fetched successfully',
      data: {
        stats: {
          totalUsers,
          totalNominations,
          pending,
          accepted,
          rejected,
        },
        recentNominations,
      },
    })
  } catch (error) {
    next(error)
  }
}

// GET /api/admin/users
export const getAdminUsers = async (req, res, next) => {
  try {
    const parsedQuery = userListQuerySchema.safeParse(req.query)

if (!parsedQuery.success) {
  return res.status(400).json({
    success: false,
    message: 'Invalid user query parameters',
    errors: parsedQuery.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    })),
  })
}

const { page, limit, search } = parsedQuery.data
const skip = (page - 1) * limit

    

    const userFilter = {
      role: 'user',
    }

    if (search) {
      const regex = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        'i'
      )

      userFilter.$or = [
        { name: regex },
        { email: regex },
        { mobile: regex },
      ]
    }

    const nominationCountLookup = {
      $lookup: {
        from: Nomination.collection.name,
        localField: '_id',
        foreignField: 'nominatedBy',
        as: 'userNominations',
      },
    }

    const [
      users,
      filteredTotal,
      totalUsers,
      totalNominations,
      usersWithNominationsResult,
    ] = await Promise.all([
      User.aggregate([
        { $match: userFilter },
        { $sort: { createdAt: -1, _id: -1 } },
        { $skip: skip },
        { $limit: limit },
        nominationCountLookup,
        {
          $addFields: {
            nominationCount: {
              $size: '$userNominations',
            },
          },
        },
        {
          $project: {
            name: 1,
            email: 1,
            mobile: 1,
            role: 1,
            createdAt: 1,
            nominationCount: 1,
          },
        },
      ]),

      User.countDocuments(userFilter),

      User.countDocuments({ role: 'user' }),

      Nomination.countDocuments(),

      Nomination.aggregate([
        {
          $group: {
            _id: '$nominatedBy',
          },
        },
        {
          $count: 'total',
        },
      ]),
    ])

    const totalPages = Math.ceil(filteredTotal / limit)

    return res.status(200).json({
      success: true,
      message: 'Registered users fetched successfully',
      data: {
        users,

        stats: {
          totalUsers,
          usersWithNominations:
            usersWithNominationsResult[0]?.total || 0,
          totalNominations,
        },

        pagination: {
          page,
          limit,
          total: filteredTotal,
          totalPages,
          hasNextPage: page * limit < filteredTotal,
          hasPreviousPage: page > 1,
        },
      },
    })
  } catch (error) {
    next(error)
  }
}

// GET /api/admin/users/:id
export const getAdminUserById = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID',
      })
    }

    const user = await User.findOne({
      _id: id,
      role: 'user',
    })
      .select('name email mobile role createdAt updatedAt')
      .lean()

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Registered user not found',
      })
    }

    const nominations = await Nomination.find({
      nominatedBy: user._id,
    })
      .select(
        'nominationId award awardTitle awardCategory nominationFor nomineeName ageGroup mobile email socialMediaUrl biography guardian status adminRemarks reviewedBy reviewedAt createdAt'
      )
      .populate('award', 'title category status')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1, _id: -1 })
      .lean()

    return res.status(200).json({
      success: true,
      message: 'User details fetched successfully',
      data: {
        user,
        nominations,
      },
    })
  } catch (error) {
    next(error)
  }
}
