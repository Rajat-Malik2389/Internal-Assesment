import { useEffect, useState } from 'react'
import {
  Award,
  Plus,
  Search,
  Pencil,
  Power,
  Layers,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'

import { awardService } from '../../../services/awardService'
import AwardFormModal from '../components/AwardFormModal'

const PAGE_SIZE = 5

export default function ManageAwards() {
  const [awardsList, setAwardsList] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [selectedAward, setSelectedAward] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  })

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  })

  const [loading, setLoading] = useState(true)
  const [updatingAwardId, setUpdatingAwardId] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [pageError, setPageError] = useState('')
  const [modalError, setModalError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let cancelled = false

    const loadAwards = async () => {
      setLoading(true)
      setPageError('')

      try {
        const params = {
          page,
          limit: PAGE_SIZE,
          status: statusFilter,
          ...(search.trim() ? { search: search.trim() } : {}),
        }

        const [
          result,
          allStats,
          activeStats,
          inactiveStats,
        ] = await Promise.all([
          awardService.getAdminAwards(params),
          awardService.getAdminAwards({
            page: 1,
            limit: 1,
            status: 'All',
          }),
          awardService.getAdminAwards({
            page: 1,
            limit: 1,
            status: 'Active',
          }),
          awardService.getAdminAwards({
            page: 1,
            limit: 1,
            status: 'Inactive',
          }),
        ])

        if (cancelled) return

        setAwardsList(result.awards || [])
        setPagination(result.pagination || {
          total: 0,
          totalPages: 1,
        })

        setStats({
          total: allStats.pagination?.total || 0,
          active: activeStats.pagination?.total || 0,
          inactive: inactiveStats.pagination?.total || 0,
        })
      } catch (error) {
        if (cancelled) return

        setPageError(
          error.response?.data?.message ||
          'Unable to load awards. Please try again.'
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadAwards()

    return () => {
      cancelled = true
    }
  }, [page, search, statusFilter, refreshKey])

  const totalPages = Math.max(1, pagination.totalPages || 1)
  const safePage = Math.min(page, totalPages)

  const openCreateModal = () => {
    setSelectedAward(null)
    setModalError('')
    setIsModalOpen(true)
  }

  const openEditModal = (award) => {
    setSelectedAward(award)
    setModalError('')
    setIsModalOpen(true)
  }

  const saveAward = async (values) => {
    setModalError('')

    try {
      if (selectedAward) {
        const id = selectedAward._id || selectedAward.id

        await awardService.updateAward(id, values)
        setSuccessMessage('Award updated successfully.')
      } else {
        await awardService.createAward(values)
        setSuccessMessage('New award created successfully.')
        setPage(1)
      }

      setIsModalOpen(false)
      setSelectedAward(null)
      setRefreshKey((current) => current + 1)
    } catch (error) {
      setModalError(
        error.response?.data?.message ||
        'Unable to save award. Please check your information and try again.'
      )
    }
  }

  const toggleStatus = async (award) => {
    const id = award._id || award.id
    const nextStatus =
      award.status === 'Active' ? 'Inactive' : 'Active'

    setUpdatingAwardId(id)
    setPageError('')
    setSuccessMessage('')

    try {
      await awardService.updateAward(id, {
        status: nextStatus,
      })

      setSuccessMessage(
        `${award.title} is now ${nextStatus}.`
      )

      setRefreshKey((current) => current + 1)
    } catch (error) {
      setPageError(
        error.response?.data?.message ||
        'Unable to update award status.'
      )
    } finally {
      setUpdatingAwardId(null)
    }
  }

  const handleSearch = (value) => {
    setSearch(value)
    setPage(1)
  }

  const handleFilter = (value) => {
    setStatusFilter(value)
    setPage(1)
  }

  return (
    <div className="space-y-8">

      {/* Header */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            ADMINISTRATION
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Manage Awards
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Create, update and manage award categories.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#101C25] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-amber-700"
        >
          <Plus size={19} />
          Create New Award
        </button>
      </section>

      {/* Success message */}
      {successMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {successMessage}

          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Error message */}
      {pageError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {pageError}

          <button
            type="button"
            onClick={() => setPageError('')}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-3">

        <Stat
          title="Total Awards"
          value={stats.total}
          icon={Layers}
          color="bg-blue-50 text-blue-700"
        />

        <Stat
          title="Active Awards"
          value={stats.active}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-700"
        />

        <Stat
          title="Inactive Awards"
          value={stats.inactive}
          icon={XCircle}
          color="bg-red-50 text-red-700"
        />

      </section>

      {/* Awards table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Filters */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Award Categories
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Review and update available categories.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => handleSearch(event.target.value)}
                placeholder="Search awards..."
                aria-label="Search awards"
                className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-amber-500 sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => handleFilter(event.target.value)}
              aria-label="Filter award status"
              className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">

          <table className="w-full min-w-[850px] text-left">

            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Award Details</th>
                <th className="px-5 py-4 font-semibold">Category</th>
                <th className="px-5 py-4 font-semibold">Age Group</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {!loading && awardsList.map((award) => {
                const id = award._id || award.id
                const updating = updatingAwardId === id

                return (
                  <tr
                    key={id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-5">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                          <Award size={21} />
                        </div>

                        <div className="max-w-xs">
                          <p className="text-sm font-bold text-slate-900">
                            {award.title}
                          </p>

                          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                            {award.description}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Eligibility: {award.eligibility}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-5 text-sm text-slate-600">
                      {award.category}
                    </td>

                    <td className="whitespace-nowrap px-5 py-5 text-sm text-slate-600">
                      {award.ageGroup}
                    </td>

                    <td className="px-5 py-5">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                          award.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {award.status}
                      </span>
                    </td>

                    <td className="px-5 py-5">
                      <div className="flex items-center gap-2">

                        <button
                          type="button"
                          onClick={() => openEditModal(award)}
                          title="Edit award"
                          aria-label={`Edit ${award.title}`}
                          className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          disabled={updating}
                          onClick={() => toggleStatus(award)}
                          title={
                            award.status === 'Active'
                              ? 'Deactivate award'
                              : 'Activate award'
                          }
                          aria-label={`${
                            award.status === 'Active'
                              ? 'Deactivate'
                              : 'Activate'
                          } ${award.title}`}
                          className={`rounded-lg border p-2.5 transition disabled:cursor-wait disabled:opacity-50 ${
                            award.status === 'Active'
                              ? 'border-red-100 text-red-600 hover:bg-red-50'
                              : 'border-emerald-100 text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          <Power size={16} />
                        </button>

                      </div>
                    </td>
                  </tr>
                )
              })}

            </tbody>
          </table>

          {/* Loading */}
          {loading && (
            <div className="px-6 py-16 text-center text-sm text-slate-500">
              Loading awards...
            </div>
          )}

          {/* Empty state */}
          {!loading && !pageError && awardsList.length === 0 && (
            <div className="px-6 py-16 text-center">
              <Search size={36} className="mx-auto text-slate-300" />

              <h3 className="mt-4 font-bold text-slate-900">
                No awards found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Create a new award or change your search and status filters.
              </p>
            </div>
          )}

        </div>

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">

          <p className="text-xs text-slate-500">
            Showing {pagination.total === 0
              ? 0
              : (safePage - 1) * PAGE_SIZE + 1}
            {' '}to{' '}
            {Math.min(safePage * PAGE_SIZE, pagination.total)}
            {' '}of {pagination.total} awards
          </p>

          <div className="flex items-center gap-2">

            <button
              type="button"
              disabled={loading || safePage === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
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
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>

          </div>
        </div>

      </section>

      {/* Create/Edit modal */}
      {isModalOpen && (
        <AwardFormModal
          key={selectedAward?._id || selectedAward?.id || 'new-award'}
          award={selectedAward}
          error={modalError}
          onSave={saveAward}
          onClose={() => {
            setIsModalOpen(false)
            setSelectedAward(null)
            setModalError('')
          }}
        />
      )}

    </div>
  )
}

function Stat({ title, value, icon: Icon, color }) {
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
          <Icon size={24} />
        </div>
      </div>
    </div>
  )
}
