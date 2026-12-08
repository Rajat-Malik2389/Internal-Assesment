
import {
  CalendarDays,
  Hash,
  UserRound,
  ArrowUpRight,
} from 'lucide-react'

const statusStyles = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
}

function formatDate(date) {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

export default function NominationCard({ nomination, onView }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-amber-300 hover:shadow-md">

      <div className="flex flex-wrap items-start justify-between gap-3">

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {nomination.category}
          </p>

          <h3 className="mt-2 text-lg font-bold text-slate-900">
            {nomination.awardTitle}
          </h3>
        </div>

        <span
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
            statusStyles[nomination.status] ||
            'border-slate-200 bg-slate-50 text-slate-600'
          }`}
        >
          {nomination.status}
        </span>

      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">

        <div className="flex items-center gap-3">
          <UserRound size={18} className="shrink-0 text-slate-400" />

          <div>
            <p className="text-xs text-slate-400">Nominee</p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {nomination.nomineeName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <CalendarDays size={18} className="shrink-0 text-slate-400" />

          <div>
            <p className="text-xs text-slate-400">Submitted on</p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {formatDate(nomination.submittedAt)}
            </p>
          </div>
        </div>

      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Hash size={15} />
          <span className="font-medium">{nomination.nominationId}</span>
        </div>

        <button
          type="button"
          onClick={() => onView(nomination)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 transition hover:text-amber-700"
        >
          View details
          <ArrowUpRight size={16} />
        </button>

      </div>
    </article>
  )
}
