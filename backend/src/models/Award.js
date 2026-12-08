
import mongoose from 'mongoose'

const awardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Award title is required'],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    category: {
      type: String,
      required: [true, 'Award category is required'],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    description: {
      type: String,
      required: [true, 'Award description is required'],
      trim: true,
      minlength: 20,
      maxlength: 500,
    },

    eligibility: {
      type: String,
      required: [true, 'Eligibility criteria are required'],
      trim: true,
      minlength: 10,
      maxlength: 500,
    },

    ageGroup: {
      type: String,
      enum: ['All ages', '8-17', '18+'],
      default: '18+',
      required: true,
    },

    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

// Useful for award listing and filtering.
awardSchema.index({
  status: 1,
  category: 1,
  createdAt: -1,
})

const Award = mongoose.model('Award', awardSchema)

export default Award

