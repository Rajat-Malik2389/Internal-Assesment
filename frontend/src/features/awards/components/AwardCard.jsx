
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Users,
  UserRound,
} from 'lucide-react'

export default function AwardCard({ award }) {
  const awardId = award._id || award.id
  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl">

      <div className="flex items-start justify-between gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
          <Award size={25} />
        </div>

        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          {award.status}
        </span>
      </div>

      <div className="mt-6">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
          {award.category}
        </span>

        <h2 className="mt-2 text-xl font-bold text-slate-900 group-hover:text-amber-700">
          {award.title}
        </h2>

        <p className="mt-3 min-h-16 text-sm leading-6 text-slate-500">
          {award.description}
        </p>
      </div>

      <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
        <div className="flex items-start gap-3">
          <Users size={17} className="mt-0.5 shrink-0 text-slate-400" />
          <div>
            <p className="text-xs font-semibold text-slate-400">
              ELIGIBILITY
            </p>
            <p className="mt-1 text-sm leading-5 text-slate-600">
              {award.eligibility}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <UserRound size={17} className="text-slate-400" />
          <div>
            <p className="text-xs font-semibold text-slate-400">
              AGE GROUP
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {award.ageGroup}
            </p>
          </div>
        </div>
      </div>

      <Link
        to={`/nominate?award=${encodeURIComponent(awardId)}`}
        className="mt-auto flex items-center justify-center gap-2 rounded-lg bg-[#101C25] px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-600"
      >
        Nominate Now
        <ArrowRight size={17} />
      </Link>

    </article>
  )
}
