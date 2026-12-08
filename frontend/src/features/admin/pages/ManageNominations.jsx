import { useEffect, useState } from 'react'
import {
  Search,
  SlidersHorizontal,
  FileText,
  Clock3,
  CheckCircle2,
  XCircle,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  AlertTriangle,
  Users,
} from 'lucide-react'

import { nominationService } from '../../../services/nominationService'
import { awardService } from '../../../services/awardService'
import NominationDetailsModal from '../components/NominationDetailsModal'

const PAGE_SIZE = 5

const statusStyles = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
}

function formatDate(date) {
  const parsed = new Date(date)

  if (Number.isNaN(parsed.getTime())) return 'Not available'

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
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
    guardianName: item.guardian?.name || '',
    guardianRelationship: item.guardian?.relationship || '',
    guardianMobile: item.guardian?.mobile || '',
    guardianEmail: item.guardian?.email || '',
  }
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {value}
          </p>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  )
}

export default function ManageNominations() {
  const [nominations, setNominations] = useState([])
  const [categories, setCategories] = useState([])

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [page, setPage] = useState(1)

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  })

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
  })

  const [selectedNomination, setSelectedNomination] = useState(null)
  const [pendingUpdate, setPendingUpdate] = useState(null)

  const [loading, setLoading] = useState(true)
  const [reviewSaving, setReviewSaving] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Load server-filtered nominations.
  useEffect(() => {
    let cancelled = false

    const loadNominations = async () => {
      setLoading(true)
      setError('')

      try {
        const params = {
          page,
          limit: PAGE_SIZE,
          status: statusFilter,
          ...(search.trim()
            ? { search: search.trim() }
            : {}),
          ...(categoryFilter !== 'All'
            ? { category: categoryFilter }
            : {}),
        }

        const result = await nominationService.getAdminNominations(params)

        if (cancelled) return

        setNominations(
          (result.nominations || []).map(mapNomination)
        )

        setPagination(result.pagination || {
          total: 0,
          totalPages: 1,
        })
      } catch (err) {
        if (cancelled) return

        setError(
          err.response?.data?.message ||
          'Unable to load nominations. Please try again.'
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadNominations()

    return () => {
      cancelled = true
    }
  }, [
    page,
    search,
    statusFilter,
    categoryFilter,
    refreshKey,
  ])

  // Load dashboard counts and available award categories.
  useEffect(() => {
    let cancelled = false

    const loadSummary = async () => {
      try {
        const [
          all,
          pending,
          accepted,
          rejected,
          awardsResult,
        ] = await Promise.all([
          nominationService.getAdminNominations({
            page: 1,
            limit: 1,
            status: 'All',
          }),
          nominationService.getAdminNominations({
            page: 1,
            limit: 1,
            status: 'Pending',
          }),
          nominationService.getAdminNominations({
            page: 1,
            limit: 1,
            status: 'Accepted',
          }),
          nominationService.getAdminNominations({
            page: 1,
            limit: 1,
            status: 'Rejected',
          }),
          awardService.getAdminAwards({
            page: 1,
            limit: 100,
            status: 'All',
          }),
        ])

        if (cancelled) return

        setStats({
          total: all.pagination?.total || 0,
          pending: pending.pagination?.total || 0,
          accepted: accepted.pagination?.total || 0,
          rejected: rejected.pagination?.total || 0,
        })

        const availableCategories = [
          ...new Set(
            (awardsResult.awards || [])
              .map((award) => award.category)
              .filter(Boolean)
          ),
        ].sort()

        setCategories(availableCategories)
      } catch {
        // Main nomination list has its own error state.
      }
    }

    loadSummary()

    return () => {
      cancelled = true
    }
  }, [refreshKey])

  const totalPages = Math.max(1, pagination.totalPages || 1)
  const safePage = Math.min(page, totalPages)

  const requestReviewSave = (values) => {
    if (!selectedNomination) return

    setPendingUpdate({
      id: selectedNomination.id,
      nominationId: selectedNomination.nominationId,
      nomineeName: selectedNomination.nomineeName,
      ...values,
    })

    setSelectedNomination(null)
    setError('')
    setSuccessMessage('')
  }

  // Persist the review decision in MongoDB.
  const confirmReviewSave = async () => {
    if (!pendingUpdate || reviewSaving) return

    setReviewSaving(true)
    setError('')

    try {
      await nominationService.updateNominationStatus(
        pendingUpdate.id,
        {
          status: pendingUpdate.status,
          adminRemarks: pendingUpdate.adminRemarks,
        }
      )

      setSuccessMessage(
        `${pendingUpdate.nominationId} updated successfully.`
      )

      setPendingUpdate(null)
      setRefreshKey((value) => value + 1)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update nomination. Please try again.'
      )
    } finally {
      setReviewSaving(false)
    }
  }

  const resetFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setCategoryFilter('All')
    setPage(1)
  }

  const hasActiveFilters =
    search !== '' ||
    statusFilter !== 'All' ||
    categoryFilter !== 'All'

  return (
    <div className="space-y-8">

      {/* Header */}
      <section>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
          ADMINISTRATION
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Manage Nominations
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Review submissions, evaluate nominees and manage nomination decisions.
        </p>
      </section>

      {/* Success */}
      {successMessage && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <span>{successMessage}</span>

          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Nominations"
          value={stats.total}
          icon={FileText}
          color="bg-blue-50 text-blue-700"
        />

        <StatCard
          title="Pending Review"
          value={stats.pending}
          icon={Clock3}
          color="bg-amber-50 text-amber-700"
        />

        <StatCard
          title="Accepted"
          value={stats.accepted}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-700"
        />

        <StatCard
          title="Rejected"
          value={stats.rejected}
          icon={XCircle}
          color="bg-red-50 text-red-700"
        />

      </section>

      {/* Nomination table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Heading and filters */}
        <div className="border-b border-slate-100 p-5">

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                All Nominations
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Search and review submitted nomination records.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users size={17} />
              {pagination.total} records found
            </div>

          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">

            <div className="relative xl:col-span-2">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(1)
                }}
                placeholder="Search ID, nominee, email or award..."
                aria-label="Search nominations"
                className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value)
                setPage(1)
              }}
              aria-label="Filter nomination status"
              className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value)
                setPage(1)
              }}
              aria-label="Filter nomination category"
              className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500"
            >
              <option value="All">All Categories</option>

              {categories.map((category) => (
                <option
                  key={category}
                  value={category.toLowerCase()}
                >
                  {category}
                </option>
              ))}
            </select>

          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-amber-700 hover:text-amber-800"
            >
              <SlidersHorizontal size={14} />
              Clear all filters
            </button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">

          <table className="w-full min-w-[900px] text-left">

            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Nomination</th>
                <th className="px-5 py-4 font-semibold">Nominee</th>
                <th className="px-5 py-4 font-semibold">Award</th>
                <th className="px-5 py-4 font-semibold">Submitted</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {!loading && nominations.map((nomination) => (
                <tr
                  key={nomination.id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-5 py-5">
                    <p className="text-sm font-bold text-slate-800">
                      {nomination.nominationId}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {nomination.category}
                    </p>
                  </td>

                  <td className="px-5 py-5">
                    <p className="text-sm font-semibold text-slate-800">
                      {nomination.nomineeName}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {nomination.nomineeEmail}
                    </p>
                  </td>

                  <td className="max-w-56 px-5 py-5 text-sm text-slate-600">
                    {nomination.awardTitle}
                  </td>

                  <td className="whitespace-nowrap px-5 py-5 text-sm text-slate-500">
                    {formatDate(nomination.submittedAt)}
                  </td>

                  <td className="px-5 py-5">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold ${
                        statusStyles[nomination.status] ||
                        'border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      {nomination.status}
                    </span>
                  </td>

                  <td className="px-5 py-5">
                    <button
                      type="button"
                      onClick={() => setSelectedNomination(nomination)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                    >
                      <Eye size={15} />
                      Review
                    </button>
                  </td>
                </tr>
              ))}

            </tbody>

          </table>

          {loading && (
            <div className="px-6 py-16 text-center text-sm text-slate-500">
              Loading nominations...
            </div>
          )}

          {!loading && !error && nominations.length === 0 && (
            <div className="px-6 py-16 text-center">
              <Search size={38} className="mx-auto text-slate-300" />

              <h3 className="mt-4 font-bold text-slate-900">
                No nominations found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your search term or filters.
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-lg bg-[#101C25] px-5 py-3 text-sm font-semibold text-white hover:bg-amber-700"
              >
                Reset Filters
              </button>
            </div>
          )}

        </div>

        {/* Server pagination */}
        <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">

          <p className="text-xs text-slate-500">
            Showing {pagination.total === 0
              ? 0
              : (safePage - 1) * PAGE_SIZE + 1}
            {' '}to{' '}
            {Math.min(safePage * PAGE_SIZE, pagination.total)}
            {' '}of {pagination.total} nominations
          </p>

          <div className="flex items-center gap-2">

            <button
              type="button"
              disabled={loading || safePage === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              aria-label="Previous page"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-2 text-sm font-semibold text-slate-700">
              {safePage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={loading || safePage >= totalPages}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              aria-label="Next page"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>

          </div>
        </div>

      </section>

      {/* Details and review modal */}
      {selectedNomination && (
        <NominationDetailsModal
          key={selectedNomination.id}
          nomination={selectedNomination}
          onClose={() => setSelectedNomination(null)}
          onSave={requestReviewSave}
        />
      )}

      {/* Review confirmation */}
      {pendingUpdate && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4">

          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-review-title"
            className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <AlertTriangle size={25} />
            </div>

            <h2
              id="confirm-review-title"
              className="mt-5 text-xl font-bold text-slate-900"
            >
              Confirm Review Decision
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              You are about to update the nomination for{' '}
              <strong className="text-slate-800">
                {pendingUpdate.nomineeName}
              </strong>{' '}
              to{' '}
              <strong className="text-slate-800">
                {pendingUpdate.status}
              </strong>.
            </p>

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-400">
                Nomination ID
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {pendingUpdate.nominationId}
              </p>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

              <button
                type="button"
                disabled={reviewSaving}
                onClick={() => setPendingUpdate(null)}
                className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={reviewSaving}
                onClick={confirmReviewSave}
                className="rounded-lg bg-[#101C25] px-5 py-3 text-sm font-semibold text-white hover:bg-amber-700 disabled:cursor-wait disabled:opacity-50"
              >
                {reviewSaving ? 'Saving...' : 'Confirm Update'}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  )
}
