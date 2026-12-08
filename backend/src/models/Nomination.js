
import mongoose from 'mongoose'

const guardianSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    relationship: {
      type: String,
      required: true,
      enum: ['Father', 'Mother', 'Legal Guardian', 'Other'],
    },

    mobile: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: '',
    },
  },
  {
    _id: false,
  }
)

const nominationSchema = new mongoose.Schema(
  {
    // Registered user who submitted the nomination.
    nominatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Award reference.
    award: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Award',
      required: true,
    },

    // Snapshot of award details at submission time.
    awardTitle: {
      type: String,
      required: true,
      trim: true,
    },

    awardCategory: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    // Automatically generated nomination ID.
    nominationId: {
      type: String,
      unique: true,
      immutable: true,
    },

    nominationFor: {
      type: String,
      enum: ['self', 'someone'],
      required: true,
    },

    nomineeName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    ageGroup: {
      type: String,
      enum: ['8-17', '18+'],
      required: true,
    },

    mobile: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    socialMediaUrl: {
      type: String,
      trim: true,
      default: '',
    },

    biography: {
      type: String,
      required: true,
      trim: true,
      minlength: 30,
      maxlength: 1000,
    },

    guardian: {
      type: guardianSchema,
      required: function () {
        return this.ageGroup === '8-17'
      },
    },

    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending',
    },

    adminRemarks: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

// Generate a unique ID based on the MongoDB ObjectId.
nominationSchema.pre('validate', function () {
  if (!this.nominationId && this._id) {
    const year = new Date().getFullYear()

    this.nominationId =
      `OCAI-${year}-${this._id.toString().toUpperCase()}`
  }
})

// Prevent the same user from submitting duplicate nominations
// in the same award category.
nominationSchema.index(
  {
    nominatedBy: 1,
    awardCategory: 1,
  },
  {
    unique: true,
    name: 'unique_user_award_category',
  }
)

// Optimize user nomination history.
nominationSchema.index({
  nominatedBy: 1,
  createdAt: -1,
})

// Optimize admin filtering.
nominationSchema.index({
  status: 1,
  createdAt: -1,
})

nominationSchema.index({
  award: 1,
  status: 1,
})

const Nomination = mongoose.model(
  'Nomination',
  nominationSchema
)

export default Nomination
