import { useCallback, useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSearchParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  UserRound,
  Users,
  ShieldCheck,
  Award,
  CheckCircle2,
} from 'lucide-react'

import { awardService } from '../../../services/awardService'
import { nominationService } from '../../../services/nominationService'
import { nominationSchema } from '../schemas/nominationSchema'

const inputClass =
  'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-100'

const errorClass = 'mt-1.5 text-xs text-red-600'

function FormField({ label, error, required, children }) {
  return (
    <div>
      <label className="text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
      {error && <p className={errorClass}>{error.message}</p>}
    </div>
  )
}

export default function NominationForm() {
  const [searchParams] = useSearchParams()
  const [awards, setAwards] = useState([])
  const [awardsLoading, setAwardsLoading] = useState(true)
  const [awardsError, setAwardsError] = useState('')
  const [submissionError, setSubmissionError] = useState('')
  const [submittedNomination, setSubmittedNomination] = useState(null)
  const [retryKey, setRetryKey] = useState(0)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(nominationSchema),
    defaultValues: {
      nominationFor: 'self',
      awardId: searchParams.get('award') || '',
      nomineeName: '',
      ageGroup: '18+',
      mobile: '',
      email: '',
      socialMediaUrl: '',
      biography: '',
      guardianName: '',
      guardianRelationship: '',
      guardianMobile: '',
      guardianEmail: '',
    },
  })

  const nominationFor = useWatch({
    control,
    name: 'nominationFor',
  })

  const ageGroup = useWatch({
    control,
    name: 'ageGroup',
  })

  const biography = useWatch({
    control,
    name: 'biography',
  })

  const loadAwards = useCallback(async () => {
    setAwardsLoading(true)
    setAwardsError('')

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
    } catch (error) {
      setAwardsError(
        error.response?.data?.message ||
        'Unable to load award categories. Please try again.'
      )
    } finally {
      setAwardsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAwards()
  }, [loadAwards, retryKey])

  const onSubmit = async (values) => {
    setSubmissionError('')

    const {
      guardianName,
      guardianRelationship,
      guardianMobile,
      guardianEmail,
      ...nominationFields
    } = values

    const payload = {
      ...nominationFields,
      socialMediaUrl: nominationFields.socialMediaUrl?.trim() || '',
      ...(values.ageGroup === '8-17'
        ? {
            guardian: {
              name: guardianName.trim(),
              relationship: guardianRelationship,
              mobile: guardianMobile.trim(),
              email: guardianEmail?.trim() || '',
            },
          }
        : {}),
    }

    try {
      const result = await nominationService.createNomination(payload)
      setSubmittedNomination(result)
    } catch (error) {
      setSubmissionError(
        error.response?.data?.message ||
        'Unable to submit your nomination. Please try again.'
      )
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <section className="bg-[#101C25] px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-4xl">

          <Link
            to="/awards"
            className="inline-flex items-center gap-2 text-sm text-slate-300 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to awards
          </Link>

          <div className="mt-9 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-300/10 text-[#E9C77B]">
              <Award size={26} />
            </div>

            <p className="text-xs font-bold tracking-[0.25em] text-amber-200">
              OCAI AWARDS 2026
            </p>
          </div>

          <h1 className="mt-6 text-4xl font-bold text-white sm:text-5xl">
            Submit a Nomination
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-slate-300">
            Tell us about the person whose achievements deserve
            recognition. Complete the details below to submit your
            nomination.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">

        {/* Actual submission success */}
        {submittedNomination ? (
          <div className="rounded-2xl border border-emerald-200 bg-white p-10 text-center shadow-sm">

            <CheckCircle2
              size={55}
              className="mx-auto text-emerald-600"
            />

            <h2 className="mt-5 text-2xl font-bold text-slate-900">
              Nomination submitted successfully!
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-slate-500">
              Your nomination has been saved successfully. You can
              track its review status from your nominations dashboard.
            </p>

            <div className="mx-auto mt-6 max-w-sm rounded-xl bg-slate-50 p-5 text-left">
              <p className="text-xs text-slate-400">
                Nomination ID
              </p>
              <p className="mt-2 break-all text-sm font-bold text-slate-900">
                {submittedNomination.nominationId || submittedNomination._id}
              </p>
              <p className="mt-3 text-xs text-amber-700">
                Status: {submittedNomination.status || 'Pending'}
              </p>
            </div>

            <Link
              to="/my-nominations"
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-[#101C25] px-7 py-3.5 text-sm font-semibold text-white hover:bg-amber-700"
            >
              View My Nominations
              <ArrowRight size={17} />
            </Link>

          </div>
        ) : (

          <>
            {awardsLoading && (
              <div className="mb-6 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-500">
                Loading available award categories...
              </div>
            )}

            {awardsError && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-200 bg-red-50 p-5"
              >
                <p className="text-sm text-red-700">{awardsError}</p>

                <button
                  type="button"
                  onClick={() => setRetryKey((value) => value + 1)}
                  className="mt-3 text-sm font-semibold text-red-800 underline"
                >
                  Retry loading awards
                </button>
              </div>
            )}

            {submissionError && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
              >
                {submissionError}
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-7"
              noValidate
            >

              {/* Nomination Type */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                <div className="mb-7">
                  <h2 className="text-xl font-bold text-slate-900">
                    01. Nomination Type
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Who would you like to nominate?
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">

                  <label className={`flex cursor-pointer items-center gap-4 rounded-xl border p-5 transition ${
                    nominationFor === 'self'
                      ? 'border-amber-500 bg-amber-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}>
                    <input
                      type="radio"
                      value="self"
                      {...register('nominationFor')}
                      className="accent-amber-600"
                    />

                    <UserRound size={23} className="text-amber-700" />

                    <div>
                      <p className="font-semibold text-slate-900">
                        Myself
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Nominate yourself
                      </p>
                    </div>
                  </label>

                  <label className={`flex cursor-pointer items-center gap-4 rounded-xl border p-5 transition ${
                    nominationFor === 'someone'
                      ? 'border-amber-500 bg-amber-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}>
                    <input
                      type="radio"
                      value="someone"
                      {...register('nominationFor')}
                      className="accent-amber-600"
                    />

                    <Users size={23} className="text-amber-700" />

                    <div>
                      <p className="font-semibold text-slate-900">
                        Someone Else
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Nominate another person
                      </p>
                    </div>
                  </label>

                </div>

                {errors.nominationFor && (
                  <p className={errorClass}>
                    {errors.nominationFor.message}
                  </p>
                )}
              </div>

              {/* Nominee Information */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                <div className="mb-7">
                  <h2 className="text-xl font-bold text-slate-900">
                    02. Nominee Information
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Provide the nominee's award and personal details.
                  </p>
                </div>

                <div className="space-y-6">

                  <FormField
                    label="Award Category"
                    required
                    error={errors.awardId}
                  >
                    <select
                      {...register('awardId')}
                      disabled={awardsLoading || awards.length === 0}
                      className={inputClass}
                    >
                      <option value="">Select an award category</option>

                      {awards.map((award) => (
                        <option key={award._id} value={award._id}>
                          {award.title}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField
                    label={nominationFor === 'self'
                      ? 'Your Full Name'
                      : "Nominee's Full Name"}
                    required
                    error={errors.nomineeName}
                  >
                    <input
                      {...register('nomineeName')}
                      placeholder="Enter full name"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField
                    label="Age Group"
                    required
                    error={errors.ageGroup}
                  >
                    <select
                      {...register('ageGroup')}
                      className={inputClass}
                    >
                      <option value="">Select age group</option>
                      <option value="8-17">8–17 years</option>
                      <option value="18+">18 years and above</option>
                    </select>
                  </FormField>

                  <div className="grid gap-6 sm:grid-cols-2">

                    <FormField
                      label="Mobile Number"
                      required
                      error={errors.mobile}
                    >
                      <input
                        type="tel"
                        {...register('mobile')}
                        placeholder="Enter mobile number"
                        className={inputClass}
                      />
                    </FormField>

                    <FormField
                      label="Email Address"
                      required
                      error={errors.email}
                    >
                      <input
                        type="email"
                        {...register('email')}
                        placeholder="Enter email address"
                        className={inputClass}
                      />
                    </FormField>

                  </div>

                  <FormField
                    label="Social Media Profile URL"
                    error={errors.socialMediaUrl}
                  >
                    <input
                      type="url"
                      {...register('socialMediaUrl')}
                      placeholder="https://linkedin.com/in/profile"
                      className={inputClass}
                    />
                  </FormField>

                </div>
              </div>

              {/* Guardian Information */}
              {ageGroup === '8-17' && (
                <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8">

                  <div className="mb-7 flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                      <ShieldCheck size={25} />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        03. Parent / Legal Guardian
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        Guardian information is required for nominees
                        between 8 and 17 years of age.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">

                    <FormField
                      label="Guardian Full Name"
                      required
                      error={errors.guardianName}
                    >
                      <input
                        {...register('guardianName')}
                        placeholder="Enter guardian's full name"
                        className={inputClass}
                      />
                    </FormField>

                    <FormField
                      label="Relationship with Nominee"
                      required
                      error={errors.guardianRelationship}
                    >
                      <select
                        {...register('guardianRelationship')}
                        className={inputClass}
                      >
                        <option value="">Select relationship</option>
                        <option value="Father">Father</option>
                        <option value="Mother">Mother</option>
                        <option value="Legal Guardian">Legal Guardian</option>
                        <option value="Other">Other</option>
                      </select>
                    </FormField>

                    <div className="grid gap-6 sm:grid-cols-2">

                      <FormField
                        label="Guardian Mobile Number"
                        required
                        error={errors.guardianMobile}
                      >
                        <input
                          type="tel"
                          {...register('guardianMobile')}
                          placeholder="Enter guardian's mobile"
                          className={inputClass}
                        />
                      </FormField>

                      <FormField
                        label="Guardian Email"
                        error={errors.guardianEmail}
                      >
                        <input
                          type="email"
                          {...register('guardianEmail')}
                          placeholder="Enter guardian's email"
                          className={inputClass}
                        />
                      </FormField>

                    </div>
                  </div>
                </div>
              )}

              {/* Biography */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                <div className="mb-7">
                  <h2 className="text-xl font-bold text-slate-900">
                    {ageGroup === '8-17' ? '04.' : '03.'} About the Nominee
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Tell us why this nominee deserves recognition.
                  </p>
                </div>

                <FormField
                  label="Introduction / Short Biography"
                  required
                  error={errors.biography}
                >
                  <textarea
                    {...register('biography')}
                    rows={6}
                    maxLength={1000}
                    placeholder="Describe achievements, contributions, experience and why the nominee deserves this award..."
                    className={inputClass + ' resize-y'}
                  />

                  <div className="mt-2 flex justify-between text-xs text-slate-400">
                    <span>Minimum 30 characters</span>
                    <span>{biography?.length || 0}/1000</span>
                  </div>
                </FormField>

              </div>

              {/* Submit */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-semibold text-slate-900">
                      Review your information
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Fields marked with * are required.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || awardsLoading || awards.length === 0}
                    className="inline-flex items-center justify-center gap-3 rounded-lg bg-[#101C25] px-8 py-4 text-sm font-bold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Nomination'}
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>

            </form>
          </>
        )}
      </section>
    </div>
  )
}
