
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X } from 'lucide-react'
import { awardSchema } from '../schemas/awardSchema'

const inputClass =
  'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100'

export default function AwardFormModal({ award, onSave, onClose, error }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(awardSchema),
    defaultValues: award || {
      title: '',
      category: '',
      description: '',
      eligibility: '',
      ageGroup: '18+',
      status: 'Active',
    },
  })

  const submitForm = (values) => {
    onSave(values)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="award-form-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >

        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Award Management
            </p>

            <h2
              id="award-form-title"
              className="mt-2 text-xl font-bold text-slate-900"
            >
              {award ? 'Edit Award' : 'Create New Award'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={21} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(submitForm)}
          className="space-y-5 p-6"
          noValidate
        >

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Award title */}
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Award Title *
            </label>

            <input
              {...register('title')}
              placeholder="e.g. Education Excellence Award"
              className={inputClass}
            />

            {errors.title && (
              <p className="mt-1 text-xs text-red-600">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Category *
            </label>

            <input
              {...register('category')}
              placeholder="e.g. Education"
              className={inputClass}
            />

            {errors.category && (
              <p className="mt-1 text-xs text-red-600">
                {errors.category.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Award Description *
            </label>

            <textarea
              {...register('description')}
              rows={3}
              placeholder="Describe the award and its purpose..."
              className={inputClass}
            />

            {errors.description && (
              <p className="mt-1 text-xs text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Eligibility */}
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Eligibility Criteria *
            </label>

            <textarea
              {...register('eligibility')}
              rows={3}
              placeholder="Who is eligible for this award?"
              className={inputClass}
            />

            {errors.eligibility && (
              <p className="mt-1 text-xs text-red-600">
                {errors.eligibility.message}
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">

            {/* Age group */}
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Age Group *
              </label>

              <select
                {...register('ageGroup')}
                className={inputClass}
              >
                <option value="All ages">All Ages</option>
                <option value="8-17">8–17 Years</option>
                <option value="18+">18+ Years</option>
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Category Status *
              </label>

              <select
                {...register('status')}
                className={inputClass}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#101C25] px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
            >
              {award ? 'Save Changes' : 'Create Award'}
            </button>

          </div>

        </form>
      </div>
    </div>
  )
}
