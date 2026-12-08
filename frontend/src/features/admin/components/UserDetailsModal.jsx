
import {
  X,
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  ShieldCheck,
  FileText,
  Award,
} from 'lucide-react'

const statusStyles = {
  Pending: 'bg-amber-50 text-amber-700',
  Accepted: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-red-50 text-red-700',
}

function formatDate(date) {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

export default function UserDetailsModal({
  user,
  nominations,
  onClose,
}) {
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
        aria-labelledby="user-details-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >

        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Registered User
            </p>

            <h2
              id="user-details-title"
              className="mt-2 text-2xl font-bold text-slate-900"
            >
              {user.name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              User account details and submission history
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close user details"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={21} />
          </button>
        </div>

        <div className="space-y-8 p-6">

          {/* User information */}
          <section>
            <h3 className="mb-5 text-sm font-bold text-slate-900">
              Account Information
            </h3>

            <div className="grid gap-6 sm:grid-cols-2">

              <div className="flex items-start gap-3">
                <UserRound size={19} className="mt-0.5 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Full Name</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {user.name}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail size={19} className="mt-0.5 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Email Address</p>
                  <p className="mt-1 break-all text-sm font-semibold text-slate-800">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={19} className="mt-0.5 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Mobile Number</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {user.mobile || 'Not provided'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck size={19} className="mt-0.5 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Account Role</p>
                  <p className="mt-1 text-sm font-semibold capitalize text-slate-800">
                    {user.role}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays size={19} className="mt-0.5 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Registration Date</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatDate(user.registeredAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileText size={19} className="mt-0.5 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Total Nominations</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {nominations.length}
                  </p>
                </div>
              </div>

            </div>
          </section>

          {/* Associated nominations */}
          <section className="border-t border-slate-100 pt-7">

            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Associated Nominations
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Nomination submissions linked to this account.
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                {nominations.length}
              </span>
            </div>

            {nominations.length > 0 ? (
              <div className="space-y-3">
                {nominations.map((nomination) => (
                  <div
                    key={nomination.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >

                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Award size={17} className="text-amber-700" />

                          <p className="text-sm font-bold text-slate-900">
                            {nomination.awardTitle}
                          </p>
                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                          {nomination.nominationId}
                        </p>

                        <p className="mt-2 text-xs text-slate-500">
                          Nominee: {nomination.nomineeName}
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          Submitted: {formatDate(nomination.submittedAt)}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          statusStyles[nomination.status] ||
                          'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {nomination.status}
                      </span>
                    </div>

                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
                <FileText size={32} className="mx-auto text-slate-300" />

                <p className="mt-3 text-sm font-semibold text-slate-700">
                  No nominations yet
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  This user has not submitted any nominations.
                </p>
              </div>
            )}

          </section>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg bg-[#101C25] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-amber-700"
          >
            Close Details
          </button>

        </div>
      </div>
    </div>
  )
}
