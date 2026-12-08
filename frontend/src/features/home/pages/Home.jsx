
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  Medal,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react'

const categories = [
  {
    title: 'Education Excellence',
    description: 'Celebrating outstanding contributions to education and learning.',
    icon: GraduationCap,
    label: 'EDUCATION',
  },
  {
    title: 'Business Leadership',
    description: 'Recognizing innovation, entrepreneurship and leadership.',
    icon: Lightbulb,
    label: 'BUSINESS',
  },
  {
    title: 'Social Impact',
    description: 'Honouring people creating meaningful change in society.',
    icon: HeartHandshake,
    label: 'SOCIAL IMPACT',
  },
  {
    title: 'Young Achiever',
    description: 'Celebrating exceptional talent and achievements among young people.',
    icon: Medal,
    label: 'YOUTH',
  },
]

const steps = [
  {
    number: '01',
    title: 'Explore Awards',
    description: 'Discover award categories and their eligibility criteria.',
  },
  {
    number: '02',
    title: 'Submit Nomination',
    description: 'Nominate yourself or someone deserving of recognition.',
  },
  {
    number: '03',
    title: 'Track Progress',
    description: 'Follow your nomination status through your dashboard.',
  },
]

const benefits = [
  {
    icon: ShieldCheck,
    title: 'Transparent Process',
    description: 'Track your nomination status from one convenient dashboard.',
  },
  {
    icon: Users,
    title: 'Celebrate People',
    description: 'Recognize individuals making a difference in their fields.',
  },
  {
    icon: Trophy,
    title: 'Meaningful Recognition',
    description: 'Bring outstanding achievements into the spotlight.',
  },
]

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-amber-600">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h2>
      <p className="mt-4 leading-7 text-slate-500">
        {description}
      </p>
    </div>
  )
}

export default function Home() {
  return (
    <div className="overflow-hidden bg-white">

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#101C25] px-6 py-20 sm:px-12 lg:px-16 lg:py-28">

          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-amber-300/20" />
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-amber-300/20" />

          <div className="relative grid items-center gap-14 lg:grid-cols-2">

            <div>
              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-xs font-semibold tracking-wider text-amber-200">
                <Sparkles size={14} />
                OCAI AWARDS 2026
              </div>

              <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Excellence deserves
                <span className="block text-[#E9C77B]">
                  recognition.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
                Celebrate exceptional people, inspiring achievements and
                outstanding contributions. Discover awards and nominate
                someone who deserves the spotlight.
              </p>

              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                <Link
                  to="/awards"
                  className="inline-flex items-center justify-center gap-3 rounded-lg bg-[#E9C77B] px-7 py-4 text-sm font-bold text-[#101C25] transition hover:bg-amber-200"
                >
                  Explore Awards
                  <ArrowRight size={18} />
                </Link>

                <Link
                  to="/register"
                  className="inline-flex items-center justify-center rounded-lg border border-white/30 px-7 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Submit a Nomination
                </Link>
              </div>

              <div className="mt-12 flex flex-wrap items-center gap-5 text-sm text-slate-400">
                <span className="flex items-center gap-2">
                  <ShieldCheck size={17} className="text-[#E9C77B]" />
                  Simple nomination process
                </span>
                <span className="flex items-center gap-2">
                  <Award size={17} className="text-[#E9C77B]" />
                  Multiple award categories
                </span>
              </div>
            </div>

            {/* Hero visual */}
            <div className="relative mx-auto flex w-full max-w-md items-center justify-center">
              <div className="absolute h-72 w-72 rounded-full bg-amber-300/10 blur-3xl" />

              <div className="relative w-full rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-[0.2em] text-amber-200">
                    CELEBRATING EXCELLENCE
                  </span>
                  <Sparkles className="text-amber-300" />
                </div>

                <div className="flex flex-col items-center py-12 text-center">
                  <div className="flex h-32 w-32 items-center justify-center rounded-full border border-amber-300/40 bg-amber-300/10">
                    <Trophy size={64} className="text-[#E9C77B]" strokeWidth={1.2} />
                  </div>

                  <h3 className="mt-8 text-3xl font-bold text-white">
                    OCAI Awards
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    Recognizing talent. Celebrating impact.
                    Inspiring excellence.
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-sm text-slate-400">
                    Edition
                  </span>
                  <span className="font-semibold text-amber-200">
                    2026
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Explore opportunities"
          title="Discover Award Categories"
          description="Explore different areas of excellence and find the category that best represents your nominee's achievements."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon

            return (
              <article
                key={category.title}
                className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-amber-50 text-amber-700 transition group-hover:bg-[#101C25] group-hover:text-amber-200">
                  <Icon size={27} strokeWidth={1.6} />
                </div>

                <p className="mt-7 text-[10px] font-bold tracking-[0.2em] text-amber-700">
                  {category.label}
                </p>

                <h3 className="mt-3 text-xl font-bold text-slate-900">
                  {category.title}
                </h3>

                <p className="mt-3 min-h-16 text-sm leading-6 text-slate-500">
                  {category.description}
                </p>

                <Link
                  to="/awards"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 transition group-hover:text-amber-700"
                >
                  Explore category
                  <ArrowRight size={16} />
                </Link>
              </article>
            )
          })}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/awards"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
          >
            View All Awards
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-slate-50 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Simple process"
            title="How It Works"
            description="A straightforward process to recognize outstanding achievements."
          />

          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-200 bg-white p-8"
              >
                <span className="text-4xl font-bold text-amber-500/40">
                  {step.number}
                </span>

                <h3 className="mt-6 text-xl font-bold text-slate-900">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Why OCAI Awards"
          title="Recognition That Matters"
          description="A platform designed to make discovering, submitting and tracking nominations straightforward."
        />

        <div className="grid gap-10 md:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon

            return (
              <div key={benefit.title} className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#101C25] text-[#E9C77B]">
                  <Icon size={30} />
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-900">
                  {benefit.title}
                </h3>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-slate-500">
                  {benefit.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-3xl bg-[#101C25] px-6 py-16 text-center sm:px-12">
          <Trophy className="mx-auto text-[#E9C77B]" size={42} />

          <h2 className="mt-6 text-3xl font-bold text-white sm:text-4xl">
            Know Someone Worth Celebrating?
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-300">
            Take the first step. Submit a nomination and help exceptional
            achievements receive the recognition they deserve.
          </p>

          <Link
            to="/register"
            className="mt-8 inline-flex items-center gap-3 rounded-lg bg-[#E9C77B] px-8 py-4 text-sm font-bold text-[#101C25] transition hover:bg-amber-200"
          >
            Get Started
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

    </div>
  )
}
