
import { useState } from 'react'
import {
  X,
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  Hash,
  Award,
  ShieldCheck,
  Save,
} from 'lucide-react'

const inputClass =
  'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100'

function Detail({ label, value, icon: Icon }) {
  if (!value) return null

  return (
    <div className="flex items-start gap-3">
      {Icon && <Icon size={18} className="mt-0.5 shrink-0 text-slate-400" />}

      <div className="min-w-0">
        <p className="text-xs text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-slate-800">
          {value}
        </p>
      </div>
    </div>
  )
}

export default function NominationDetailsModal({
  nomination,
  onClose,
  onSave,
}) {
  const [status, setStatus] = useState(nomination.status)
  const [remarks, setRemarks] = useState(nomination.adminRemarks || '')

  const handleSubmit = (event) => {
    event.preventDefault()

    onSave({
      status,
      adminRemarks: remarks.trim(),
    })
  }

  const submittedDate = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(nomination.submittedAt))

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="nomination-modal-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >

        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Nomination Review
            </p>

            <h2
              id="nomination-modal-title"
              className="mt-2 text-xl font-bold text-slate-900"
            >
              {nomination.awardTitle}
            </h2>

            <p className="mt-2 text-xs text-slate-500">
              {nomination.nominationId}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={21} />
          </button>
        </div>

        <div className="space-y-7 p-6">

          {/* Nominee details */}
          <section>
            <h3 className="mb-5 text-sm font-bold text-slate-900">
              Nominee Information
            </h3>

            <div className="grid gap-5 sm:grid-cols-2">

              <Detail
                label="Nominee Name"
                value={nomination.nomineeName}
                icon={UserRound}
              />

              <Detail
                label="Nomination Type"
                value={nomination.nominationFor}
                icon={Award}
              />

              <Detail
                label="Email Address"
                value={nomination.nomineeEmail}
                icon={Mail}
              />

              <Detail
                label="Mobile Number"
                value={nomination.mobile}
                icon={Phone}
              />

              <Detail
                label="Award Category"
                value={nomination.category}
                icon={Award}
              />

              <Detail
                label="Submission Date"
                value={submittedDate}
                icon={CalendarDays}
              />

              <Detail
                label="Nomination ID"
                value={nomination.nominationId}
                icon={Hash}
              />

              <Detail
                label="Age Group"
                value={nomination.ageGroup}
                icon={UserRound}
              />

            </div>
          </section>

          {/* Biography */}
          {nomination.biography && (
            <section className="rounded-xl bg-slate-50 p-5">
              <h3 className="text-sm font-bold text-slate-800">
                Nominee Introduction
              </h3>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {nomination.biography}
              </p>
            </section>
          )}

          {/* Guardian details */}
          {(nomination.guardianName || nomination.guardianMobile) && (
            <section className="rounded-xl border border-amber-200 bg-amber-50/50 p-5">
              <div className="mb-4 flex items-center gap-2">
                <ShieldCheck size={19} className="text-amber-700" />
                <h3 className="text-sm font-bold text-slate-800">
                  Parent / Legal Guardian
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Detail
                  label="Guardian Name"
                  value={nomination.guardianName}
                  icon={UserRound}
                />

                <Detail
                  label="Relationship"
                  value={nomination.guardianRelationship}
                />

                <Detail
                  label="Guardian Mobile"
                  value={nomination.guardianMobile}
                  icon={Phone}
                />

                <Detail
                  label="Guardian Email"
                  value={nomination.guardianEmail}
                  icon={Mail}
                />
              </div>
            </section>
          )}

          {/* Review form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-5 border-t border-slate-100 pt-6"
          >
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Review Nomination
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Update the nomination status and provide remarks.
              </p>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Nomination Status
              </label>

              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className={inputClass}
              >
                <option value="Pending">Pending</option>
                <option value="Accepted">Accepted</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Admin Remarks
              </label>

              <textarea
                value={remarks}
                onChange={(event) => setRemarks(event.target.value)}
                rows={4}
                maxLength={1000}
                placeholder="Add review comments or decision remarks..."
                className={inputClass + ' resize-y'}
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {remarks.length}/1000
              </p>
            </div>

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
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#101C25] px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-700"
              >
                <Save size={17} />
                Save Review
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  )
}
