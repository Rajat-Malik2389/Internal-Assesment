import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Search,
  SlidersHorizontal,
  Award,
  SearchX,
  X,
} from 'lucide-react'

import { awardService } from '../../../services/awardService'
import AwardCard from '../components/AwardCard'

export default function Awards() {
  const [awards, setAwards] = useState([])
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadAwards = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const firstPage = await awardService.getPublicAwards({
        page: 1,
        limit: 100,
      })

      let records = firstPage.awards || []
      const totalPages = firstPage.pagination?.totalPages || 1

      for (let page = 2; page <= totalPages; page += 1) {
        const result = await awardService.getPublicAwards({
          page,
          limit: 100,
        })
        records = [...records, ...(result.awards || [])]
      }

      setAwards(records)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load awards. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAwards()
  }, [loadAwards])

  const categories = useMemo(
    () => [
      'All',
      ...new Set(awards.map((award) => award.category)),
    ],
    [awards]
  )

  const filteredAwards = useMemo(() => {
    const searchText = search.toLowerCase().trim()

    return awards.filter((award) => {
      const matchesSearch =
        !searchText ||
        award.title?.toLowerCase().includes(searchText) ||
        award.description?.toLowerCase().includes(searchText) ||
        award.category?.toLowerCase().includes(searchText) ||
        award.eligibility?.toLowerCase().includes(searchText)

      const matchesCategory =
        selectedCategory === 'All' ||
        award.category === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [awards, search, selectedCategory])

  const clearFilters = () => {
    setSearch('')
    setSelectedCategory('All')
  }

  return (
    <div className="min-h-screen bg-slate-50">

      <section className="bg-[#101C25] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl text-center">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-300/10 text-[#E9C77B]">
            <Award size={30} />
          </div>

          <p className="mt-6 text-xs font-bold tracking-[0.3em] text-amber-200">
            OCAI AWARDS 2026
          </p>

          <h1 className="mt-4 text-4xl font-bold text-white sm:text-5xl">
            Explore Award Categories
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-300">
            Discover opportunities to celebrate outstanding achievements.
            Find the right award category and nominate someone deserving
            of recognition.
          </p>

        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">

        <div className="mb-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex flex-col gap-4 lg:flex-row">

            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by award title, category or eligibility..."
                aria-label="Search awards"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            <div className="flex items-center gap-3">
              <SlidersHorizontal
                size={19}
                className="shrink-0 text-slate-400"
              />

              <select
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
                aria-label="Filter by category"
                className="w-full min-w-48 rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm outline-none focus:border-amber-500"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === 'All' ? 'All Categories' : category}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={clearFilters}
                className="flex shrink-0 items-center gap-1 text-sm font-medium text-slate-500 hover:text-red-600"
              >
                <X size={16} />
                Clear
              </button>
            </div>

          </div>
        </div>

        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Available Awards
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {loading ? 'Loading awards...' : `${filteredAwards.length} awards found`}
            </p>
          </div>

          <span className="text-sm text-slate-500">
            {!loading && `Showing ${filteredAwards.length} of ${awards.length}`}
          </span>
        </div>

        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-white px-6 py-16 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={loadAwards}
              className="mt-5 rounded-lg bg-[#101C25] px-6 py-3 text-sm font-semibold text-white hover:bg-amber-600"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && filteredAwards.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAwards.map((award) => (
              <AwardCard key={award._id} award={award} />
            ))}
          </div>
        )}

        {!loading && !error && filteredAwards.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
            <SearchX size={45} className="mx-auto text-slate-300" />

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              {awards.length === 0 ? 'No awards available' : 'No awards found'}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {awards.length === 0
                ? 'New award categories will appear here when published.'
                : 'Try changing your search or selecting another category.'}
            </p>

            {awards.length > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-lg bg-[#101C25] px-6 py-3 text-sm font-semibold text-white hover:bg-amber-600"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

      </section>
    </div>
  )
}
