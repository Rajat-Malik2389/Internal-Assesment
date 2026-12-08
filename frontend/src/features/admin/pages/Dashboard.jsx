
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  FileText,
  Clock3,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  Award,
  UserCog,
  ClipboardList,
  CalendarDays,
  RefreshCw,
} from 'lucide-react'

import StatCard from '../components/StatCard'
import api from '../../../services/api'

const statusStyles = {
  Pending: 'bg-amber-50 text-amber-700',
  Accepted: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-red-50 text-red-700',
}

function formatDate(date) {
  if (!date) return 'N/A'

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

function QuickAction({ action }) {
  const Icon = action.icon

  return (
    <Link
      to={action.path}
      className="group flex items-center gap-3 rounded-xl border border-slate-100 p-4 transition hover:border-amber-200 hover:bg-amber-50/50"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 group-hover:bg-amber-100 group-hover:text-amber-800">
        <Icon size={21} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-slate-800">
          {action.title}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {action.description}
        </p>
      </div>

      <ArrowUpRight
        size={17}
        className="shrink-0 text-slate-400 transition group-hover:text-amber-700"
      />
    </Link>
  )
}

export default function AdminDashboard() {

  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const quickActions = [
    {
      title: 'Manage Awards',
      description: 'Create and update award categories',
      icon: Award,
      path: `/admin/awards`,
    },
    {
      title: 'Manage Nominations',
      description: 'Review and process submissions',
      icon: ClipboardList,
      path: `/admin/nominations`,
    },
    {
      title: 'Manage Users',
      description: 'View registered users',
      icon: UserCog,
      path: `/admin/users`,
    },
  ]

  const fetchDashboard = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/admin/dashboard')

      setDashboard(response.data.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load dashboard statistics. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const stats = [
    {
      title: 'Registered Users',
      value: dashboard?.stats?.totalUsers ?? 0,
      description: 'Total customer accounts',
      icon: Users,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      title: 'Total Nominations',
      value: dashboard?.stats?.totalNominations ?? 0,
      description: 'All submitted nominations',
      icon: FileText,
      color: 'bg-violet-50 text-violet-700',
    },
    {
      title: 'Pending Nominations',
      value: dashboard?.stats?.pending ?? 0,
      description: 'Awaiting review',
      icon: Clock3,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      title: 'Accepted Nominations',
      value: dashboard?.stats?.accepted ?? 0,
      description: 'Approved submissions',
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: 'Rejected Nominations',
      value: dashboard?.stats?.rejected ?? 0,
      description: 'Rejected submissions',
      icon: XCircle,
      color: 'bg-red-50 text-red-700',
    },
  ]

  const recentNominations = dashboard?.recentNominations ?? []

  return (
    <div className="space-y-8">

      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            OCAI AWARDS 2026
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Overview of platform activity and nomination submissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">

          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            <CalendarDays size={17} />
            {formatDate(new Date())}
          </div>

          <button
            type="button"
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>

        </div>
      </section>

      {/* API Error */}
      {error && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center"
        >
          <p className="text-sm text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={fetchDashboard}
            className="text-sm font-semibold text-red-800 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <section>

        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-900">
            Platform Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Live statistics from MongoDB
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

          {stats.map((stat) => (
            <StatCard
              key={stat.title}
              {...stat}
            />
          ))}

        </div>

        {loading && !dashboard && (
          <p className="mt-4 text-sm text-slate-500">
            Loading dashboard statistics...
          </p>
        )}

      </section>

      {/* Recent nominations and quick actions */}
      <section className="grid gap-7 xl:grid-cols-3">

        {/* Recent nominations */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white xl:col-span-2">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Recent Nominations
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Latest five nomination submissions
              </p>
            </div>

            <Link
              to={`/admin/nominations`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-800"
            >
              View all
              <ArrowUpRight size={16} />
            </Link>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[650px] text-left">

              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Nominee</th>
                  <th className="px-5 py-4 font-semibold">Award</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {recentNominations.map((nomination) => (
                  <tr
                    key={nomination._id}
                    className="transition hover:bg-slate-50"
                  >

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {nomination.nomineeName}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {nomination.nominationId}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {nomination.awardTitle}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                      {formatDate(nomination.createdAt)}
                    </td>

                    <td className="px-5 py-4">

                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                          statusStyles[nomination.status] ||
                          'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {nomination.status}
                      </span>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

          {!loading && recentNominations.length === 0 && !error && (
            <div className="p-10 text-center">
              <FileText
                size={35}
                className="mx-auto text-slate-300"
              />

              <p className="mt-3 text-sm font-semibold text-slate-700">
                No nominations available
              </p>

              <p className="mt-1 text-xs text-slate-500">
                New submissions will appear here.
              </p>
            </div>
          )}

        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">

          <h2 className="text-lg font-bold text-slate-900">
            Quick Actions
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Access admin modules
          </p>

          <div className="mt-6 space-y-3">

            {quickActions.map((action) => (
              <QuickAction
                key={action.path}
                action={action}
              />
            ))}

          </div>

        </div>

      </section>

    </div>
  )
}
