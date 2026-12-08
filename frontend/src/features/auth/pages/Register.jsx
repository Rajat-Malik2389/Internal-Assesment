
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Award,
  ArrowRight,
  UserRound,
  Mail,
  LockKeyhole,
} from 'lucide-react'

import { registerSchema } from '../schemas/authSchema'
import { useAuth } from '../../../context/AuthContext'

const inputClass =
  'mt-2 w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100'

export default function Register() {
  const [serverError, setServerError] = useState('')

  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (values) => {
    setServerError('')

    try {
      const user = await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
      })

      const requestedPath = location.state?.from?.pathname

      const destination = requestedPath?.startsWith('/')
        ? requestedPath
        : user.role === 'admin'
          ? '/admin'
          : '/my-nominations'

      navigate(destination, { replace: true })

    } catch (error) {
      setServerError(
        error.response?.data?.message ||
        'Registration failed. Please try again.'
      )
    }
  }

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-slate-50 px-4 py-14">

      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xl sm:p-10">

          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#101C25] text-[#E9C77B]">
              <Award size={25} />
            </div>

            <span className="text-xl font-bold text-slate-900">
              OCAI Awards
            </span>
          </Link>

          <div className="mt-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
              Join OCAI Awards
            </p>

            <h1 className="mt-3 text-3xl font-bold text-slate-900">
              Create your account
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Register to submit nominations and track your submissions.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-8 space-y-5"
            noValidate
          >

            {/* Full name */}
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Full Name
              </label>

              <div className="relative">
                <UserRound
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  {...register('name')}
                  className={inputClass}
                />
              </div>

              {errors.name && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  {...register('email')}
                  className={inputClass}
                />
              </div>

              {errors.email && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="password"
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                  {...register('password')}
                  className={inputClass}
                />
              </div>

              {errors.password && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Confirm Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="password"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  {...register('confirmPassword')}
                  className={inputClass}
                />
              </div>

              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* API errors */}
            {serverError && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#101C25] px-6 py-4 text-sm font-bold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
              <ArrowRight size={18} />
            </button>

          </form>

          <div className="mt-7 border-t border-slate-100 pt-6 text-center">
            <p className="text-sm text-slate-500">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-amber-700 hover:text-amber-800"
              >
                Sign In
              </Link>
            </p>
          </div>

        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          OCAI Awards 2026 · Excellence deserves recognition.
        </p>
      </div>
    </div>
  )
}
