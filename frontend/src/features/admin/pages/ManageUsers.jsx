
import { useEffect, useState } from 'react'
import {
  Users,
  Search,
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  FileText,
  Eye,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react'

import api from '../../../services/api'
import UserDetailsModal from '../components/UserDetailsModal'

const PAGE_SIZE = 5

function formatDate(date) {
  if (!date) return 'N/A'

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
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

export default function ManageUsers() {
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({
    totalUsers: 0,
    usersWithNominations: 0,
    totalNominations: 0,
  })

  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  })
  function formatDate(date) {
  if (!date) return 'N/A'

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selectedUser, setSelectedUser] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')

  // Fetch users using server-side pagination and search.
  useEffect(() => {
    let cancelled = false

    const fetchUsers = async () => {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('/admin/users', {
          params: {
            page,
            limit: PAGE_SIZE,
            search: search.trim(),
          },
        })

        if (cancelled) return

        const result = response.data.data

        setUsers(result.users)
        setStats(result.stats)
        setPagination(result.pagination)

      } catch (err) {
        if (cancelled) return

        setError(
          err.response?.data?.message ||
          'Unable to load registered users. Please try again.'
        )
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    const timer = setTimeout(fetchUsers, search ? 300 : 0)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [page, search])

  // Fetch complete user details from the API.
  const openUserDetails = async (user) => {
    setDetailsError('')
    setSelectedUser(null)
    setDetailsLoading(true)

    try {
      const response = await api.get(`/admin/users/${user._id}`)

      setSelectedUser(response.data.data)

    } catch (err) {
      setDetailsError(
        err.response?.data?.message ||
        'Unable to load user details.'
      )
    } finally {
      setDetailsLoading(false)
    }
  }

  const clearSearch = () => {
    setSearch('')
    setPage(1)
  }

  const statsCards = [
    {
      title: 'Registered Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      title: 'Users With Nominations',
      value: stats.usersWithNominations,
      icon: FileText,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: 'Total Nominations',
      value: stats.totalNominations,
      icon: ShieldCheck,
      color: 'bg-violet-50 text-violet-700',
    },
  ]

  return (
    <div className="space-y-8">

      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            ADMINISTRATION
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Manage Users
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            View registered users and their associated nomination activity.
          </p>
        </div>

        <button
          type="button"
          onClick={clearSearch}
          disabled={loading}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Reset Search
        </button>

      </section>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statsCards.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}
      </section>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* User table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Toolbar */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Registered Users
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Live user records from MongoDB.
            </p>
          </div>

          <div className="relative w-full sm:max-w-sm">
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
              placeholder="Search name, email or mobile..."
              aria-label="Search registered users"
              className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </div>

        </div>

        {/* Table */}
        <div className="overflow-x-auto">

          <table className="w-full min-w-[850px] text-left">

            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">User</th>
                <th className="px-5 py-4 font-semibold">Contact</th>
                <th className="px-5 py-4 font-semibold">Role</th>
                <th className="px-5 py-4 font-semibold">Joined</th>
                <th className="px-5 py-4 font-semibold">Nominations</th>
                <th className="px-5 py-4 font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {users.map((user) => (
                <tr
                  key={user._id}
                  className="transition hover:bg-slate-50"
                >

                  <td className="px-5 py-5">
                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-sm font-bold text-amber-800">
                        {user.name
                          .split(' ')
                          .map((part) => part[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          {user.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          ID: {user._id}
                        </p>
                      </div>

                    </div>
                  </td>

                  <td className="px-5 py-5">
                    <div className="space-y-2">

                      <p className="flex items-center gap-2 text-sm text-slate-600">
                        <Mail size={14} className="shrink-0 text-slate-400" />
                        {user.email}
                      </p>

                      <p className="flex items-center gap-2 text-xs text-slate-500">
                        <Phone size={14} className="shrink-0 text-slate-400" />
                        {user.mobile || 'Not provided'}
                      </p>

                    </div>
                  </td>

                  <td className="px-5 py-5">
                    <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold capitalize text-blue-700">
                      {user.role}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-5">
                    <p className="flex items-center gap-2 text-sm text-slate-600">
                      <CalendarDays size={15} className="text-slate-400" />
                      {formatDate(user.createdAt)}
                    </p>
                  </td>

                  <td className="px-5 py-5">
                    <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
                      <FileText size={15} />
                      {user.nominationCount}
                    </span>
                  </td>

                  <td className="px-5 py-5">
                    <button
                      type="button"
                      onClick={() => openUserDetails(user)}
                      disabled={detailsLoading}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800 disabled:opacity-50"
                    >
                      <Eye size={15} />
                      View Details
                    </button>
                  </td>

                </tr>
              ))}

            </tbody>
          </table>

          {loading && (
            <div className="p-10 text-center text-sm text-slate-500">
              <RefreshCw size={22} className="mx-auto animate-spin" />
              <p className="mt-3">Loading registered users...</p>
            </div>
          )}

          {!loading && !error && users.length === 0 && (
            <div className="px-6 py-16 text-center">
              <UserRound size={40} className="mx-auto text-slate-300" />

              <h3 className="mt-4 font-bold text-slate-900">
                No users found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try searching with a different name or email.
              </p>

              <button
                type="button"
                onClick={clearSearch}
                className="mt-5 rounded-lg bg-[#101C25] px-5 py-3 text-sm font-semibold text-white hover:bg-amber-700"
              >
                Clear Search
              </button>
            </div>
          )}

        </div>

        {/* Server-side pagination */}
        <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">

          <p className="text-xs text-slate-500">
            Showing{' '}
            {pagination.total === 0
              ? 0
              : (pagination.page - 1) * pagination.limit + 1}
            {' '}to{' '}
            {Math.min(
              pagination.page * pagination.limit,
              pagination.total
            )}
            {' '}of {pagination.total} users
          </p>

          <div className="flex items-center gap-2">

            <button
              type="button"
              disabled={
                loading ||
                !pagination.hasPreviousPage
              }
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              aria-label="Previous page"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-2 text-sm font-semibold text-slate-700">
              {pagination.totalPages === 0
                ? 0
                : pagination.page}
              {' / '}
              {pagination.totalPages}
            </span>

            <button
              type="button"
              disabled={
                loading ||
                !pagination.hasNextPage
              }
              onClick={() => setPage((current) => current + 1)}
              aria-label="Next page"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>

          </div>

        </div>

      </section>

      {/* User details */}
      {selectedUser && (
        <UserDetailsModal
          user={selectedUser.user}
          nominations={selectedUser.nominations}
          onClose={() => setSelectedUser(null)}
        />
      )}

      {/* Details loading / error */}
      {detailsLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50">
          <div className="rounded-xl bg-white px-8 py-6 text-center">
            <RefreshCw size={25} className="mx-auto animate-spin text-amber-600" />
            <p className="mt-3 text-sm text-slate-600">
              Loading user details...
            </p>
          </div>
        </div>
      )}

      {detailsError && (
        <div className="fixed bottom-5 right-5 z-[60] flex max-w-sm items-center justify-between gap-4 rounded-xl border border-red-200 bg-white p-4 shadow-lg">
          <p className="text-sm text-red-700">{detailsError}</p>
          <button
            type="button"
            onClick={() => setDetailsError('')}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

    </div>
  )
}
