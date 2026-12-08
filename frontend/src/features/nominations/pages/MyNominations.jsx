import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  Clock3,
  CheckCircle2,
  XCircle,
  Search,
  SlidersHorizontal,
  FileText,
  X,
  CalendarDays,
  UserRound,
  Hash,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import { nominationService } from '../../../services/nominationService'
import NominationCard from '../components/NominationCard'

const PAGE_SIZE = 6
const statusOptions = ['All', 'Pending', 'Accepted', 'Rejected']

const statusStyles = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
}

function formatDate(date) {
  if (!date) return 'Not available'

  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) return 'Not available'

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(parsed)
}

function StatCard({ title, value, icon: Icon, iconClass }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {value}
          </p>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconClass}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  )
}

function mapNomination(item) {
  return {
    ...item,
    id: item._id,
    category: item.award?.category || item.awardCategory || '',
    awardTitle: item.awardTitle || item.award?.title || 'Award',
    nomineeEmail: item.email || '',
    submittedAt: item.createdAt,
    nominationFor:
      item.nominationFor === 'self' ? 'Myself' : 'Someone Else',
  }
}

export default function MyNominations() {
  const [nominations, setNominations] = useState([])
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
  })

  const [search, setSearch] = useState('')
  const [activeStatus, setActiveStatus] = useState('All')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  })

  const [selectedNomination, setSelectedNomination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    const loadNominations = async () => {
      setLoading(true)
      setError('')

      try {
        const result = await nominationService.getMyNominations({
          page,
          limit: PAGE_SIZE,
          status: activeStatus,
          ...(search.trim() ? { search: search.trim() } : {}),
        })

        if (cancelled) return

        setNominations((result.nominations || []).map(mapNomination))
        setPagination(result.pagination || {
          total: 0,
          totalPages: 1,
        })
      } catch (err) {
        if (cancelled) return

        setError(
          err.response?.data?.message ||
          'Unable to load your nominations. Please try again.'
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadNominations()

    return () => {
      cancelled = true
    }
  }, [page, activeStatus, search, refreshKey])

  useEffect(() => {
    let cancelled = false

    const loadStats = async () => {
      try {
        const [all, pending, accepted, rejected] = await Promise.all([
          nominationService.getMyNominations({
            page: 1,
            limit: 1,
            status: 'All',
          }),
          nominationService.getMyNominations({
            page: 1,
            limit: 1,
            status: 'Pending',
          }),
          nominationService.getMyNominations({
            page: 1,
            limit: 1,
            status: 'Accepted',
          }),
          nominationService.getMyNominations({
            page: 1,
            limit: 1,
            status: 'Rejected',
          }),
        ])

        if (cancelled) return

        setStats({
          total: all.pagination?.total || 0,
          pending: pending.pagination?.total || 0,
          accepted: accepted.pagination?.total || 0,
          rejected: rejected.pagination?.total || 0,
        })
      } catch {
        // The main list displays authentication and API errors.
      }
    }

    loadStats()

    return () => {
      cancelled = true
    }
  }, [refreshKey])

  const totalPages = Math.max(1, pagination.totalPages || 1)
  const safePage = Math.min(page, totalPages)

  const handleSearch = (value) => {
    setSearch(value)
    setPage(1)
  }

  const handleStatus = (status) => {
    setActiveStatus(status)
    setPage(1)
  }

  const resetFilters = () => {
    setSearch('')
    setActiveStatus('All')
    setPage(1)
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Page header */}
      <section className="bg-[#101C25] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.25em] text-amber-200">
                CUSTOMER DASHBOARD
              </p>

              <h1 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
                My Nominations
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
                View your submitted nominations and keep track of their
                review status.
              </p>
            </div>

            <Link
              to="/awards"
              className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#E9C77B] px-5 py-3 text-sm font-bold text-[#101C25] transition hover:bg-amber-200"
            >
              <Award size={17} />
              Explore Awards
            </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Nominations"
            value={stats.total}
            icon={FileText}
            iconClass="bg-slate-100 text-slate-700"
          />

          <StatCard
            title="Pending Review"
            value={stats.pending}
            icon={Clock3}
            iconClass="bg-amber-50 text-amber-700"
          />

          <StatCard
            title="Accepted"
            value={stats.accepted}
            icon={CheckCircle2}
            iconClass="bg-emerald-50 text-emerald-700"
          />

          <StatCard
            title="Rejected"
            value={stats.rejected}
            icon={XCircle}
            iconClass="bg-red-50 text-red-700"
          />
        </div>

        {/* Search and filters */}
        <section className="mt-10">

          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Submission History
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Search and review your nomination records.
              </p>
            </div>

            <div className="relative w-full lg:max-w-md">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => handleSearch(event.target.value)}
                placeholder="Search nomination ID, nominee or award"
                aria-label="Search nominations"
                className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              />
            </div>
          </div>

          {/* Status tabs */}
          <div className="mt-7 flex flex-wrap items-center gap-2">
            <SlidersHorizontal size={17} className="mr-1 text-slate-400" />

            {statusOptions.map((status) => {
              const active = activeStatus === status

              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => handleStatus(status)}
                  className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-[#101C25] text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-400'
                  }`}
                >
                  {status}
                </button>
              )
            })}
          </div>

        </section>

        {/* Nomination records */}
        <section className="mt-7">

          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              Showing{' '}
              <span className="font-semibold text-slate-900">
                {pagination.total === 0
                  ? 0
                  : (safePage - 1) * PAGE_SIZE + 1}
              </span>
              {' '}to{' '}
              {Math.min(safePage * PAGE_SIZE, pagination.total)}
              {' '}of {pagination.total} nominations
            </p>

            {(search || activeStatus !== 'All') && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-sm font-semibold text-amber-700 hover:text-amber-800"
              >
                Clear filters
              </button>
            )}
          </div>

          {loading && (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center text-sm text-slate-500">
              Loading your nominations...
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-white px-6 py-16 text-center">
              <p className="text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={() => setRefreshKey((value) => value + 1)}
                className="mt-5 rounded-lg bg-[#101C25] px-6 py-3 text-sm font-semibold text-white hover:bg-amber-700"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && nominations.length > 0 && (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                {nominations.map((nomination) => (
                  <NominationCard
                    key={nomination.id}
                    nomination={nomination}
                    onView={setSelectedNomination}
                  />
                ))}
              </div>

              {/* Server pagination */}
              <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <p className="text-xs text-slate-500">
                  Page {safePage} of {totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    aria-label="Previous page"
                    className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span className="px-2 text-sm font-semibold text-slate-700">
                    {safePage} / {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                    aria-label="Next page"
                    className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}

          {!loading && !error && nominations.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
              <Search size={40} className="mx-auto text-slate-300" />

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                {pagination.total === 0
                  ? 'No nominations yet'
                  : 'No nominations found'}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {pagination.total === 0
                  ? 'Your submitted nominations will appear here.'
                  : 'Try another search term or status filter.'}
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-lg bg-[#101C25] px-6 py-3 text-sm font-semibold text-white hover:bg-amber-700"
              >
                Reset filters
              </button>
            </div>
          )}

        </section>
      </main>

      {/* Nomination details modal */}
      {selectedNomination && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedNomination(null)
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="nomination-detail-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >

            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                  Nomination Details
                </p>

                <h2
                  id="nomination-detail-title"
                  className="mt-2 text-2xl font-bold text-slate-900"
                >
                  {selectedNomination.awardTitle}
                </h2>

                <p className="mt-2 text-xs text-slate-500">
                  {selectedNomination.nominationId}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedNomination(null)}
                aria-label="Close details"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={21} />
              </button>
            </div>

            <div className="mt-6">
              <span
                className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  statusStyles[selectedNomination.status] ||
                  'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                {selectedNomination.status}
              </span>
            </div>

            <div className="mt-7 space-y-5">

              <div className="flex gap-3">
                <Hash size={18} className="mt-1 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Nomination ID</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {selectedNomination.nominationId}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <UserRound size={18} className="mt-1 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Nominee</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {selectedNomination.nomineeName}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedNomination.nominationFor}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedNomination.nomineeEmail}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <CalendarDays size={18} className="mt-1 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-400">Submission Date</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatDate(selectedNomination.submittedAt)}
                  </p>
                </div>
              </div>

              {selectedNomination.biography && (
                <div className="rounded-xl bg-slate-50 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    About the Nominee
                  </p>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {selectedNomination.biography}
                  </p>
                </div>
              )}

            </div>

            <div className="mt-7 rounded-xl bg-slate-50 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Admin Remarks
              </p>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                {selectedNomination.adminRemarks ||
                  'No remarks have been added yet.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedNomination(null)}
              className="mt-7 w-full rounded-lg bg-[#101C25] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-amber-700"
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  )
}
