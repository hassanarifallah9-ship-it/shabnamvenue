import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/auth-context'
import { useToast } from '@/components/ui/toast'
import { PageSkeleton } from '@/components/ui/skeleton'
import { referenceAssets } from '@/data/reference-assets'
import { siteContact } from '@/data/site'
import { cn } from '@/lib/utils'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

type FormValues = z.infer<typeof schema>

const inputClass =
  'h-11 rounded-xl border-charcoal/12 bg-cream/50 text-base shadow-none focus-visible:border-gold/50 focus-visible:ring-gold/30 sm:h-10 sm:text-sm'

export function AdminLoginPage() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  if (loading) {
    return (
      <AdminLoginShell>
        <AdminLoginCard>
          <div className="px-6 py-8 sm:px-8">
            <PageSkeleton />
          </div>
        </AdminLoginCard>
      </AdminLoginShell>
    )
  }

  if (user) {
    return <Navigate to="/admin" replace />
  }

  const onSubmit = async (values: FormValues) => {
    try {
      await login(values.email, values.password)
      toast({ title: 'Welcome back', description: 'Signed in successfully.', variant: 'success' })
      navigate('/admin', { replace: true })
    } catch (error) {
      let message = 'Unable to sign in'
      if (axios.isAxiosError(error)) {
        message = (error.response?.data as { error?: { message?: string } })?.error?.message ?? message
      }
      toast({ title: 'Login failed', description: message, variant: 'error' })
    }
  }

  return (
    <AdminLoginShell>
      <AdminLoginCard>
        <div className="admin-login-card-header relative px-6 pb-8 pt-9 text-center sm:px-8 sm:pb-9 sm:pt-10">
          <div className="mx-auto inline-flex items-center justify-center rounded-full bg-charcoal/40 p-3 ring-1 ring-gold/35 ring-offset-2 ring-offset-transparent backdrop-blur-sm sm:p-3.5">
            <img
              src={referenceAssets.logo}
              alt={siteContact.name}
              className="admin-login-logo h-[4.5rem] w-auto max-w-[11rem] object-contain sm:h-20 sm:max-w-[12rem]"
              width={192}
              height={80}
            />
          </div>
          <p className="mt-5 font-sans text-[11px] font-semibold uppercase tracking-[0.32em] text-gold">
            Staff portal
          </p>
          <h1 className="mt-2 font-sans text-2xl font-semibold tracking-tight text-white sm:text-[1.7rem]">
            Admin sign in
          </h1>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-white/72 sm:max-w-sm">
            Secure access for authorised venue staff only.
          </p>
        </div>

        <div className="border-t border-charcoal/8 bg-white px-6 py-6 sm:px-8 sm:py-7">
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-charcoal/90">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                className={inputClass}
                {...register('email')}
              />
              {errors.email && <p className="text-xs text-danger">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-charcoal/90">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                className={inputClass}
                {...register('password')}
              />
              {errors.password && (
                <p className="text-xs text-danger">{errors.password.message}</p>
              )}
            </div>
            <Button
              type="submit"
              className="h-11 w-full rounded-xl text-sm font-semibold uppercase tracking-wide sm:h-10"
              variant="gold"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </div>
      </AdminLoginCard>

      <Link
        to="/"
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to website
      </Link>
    </AdminLoginShell>
  )
}

function AdminLoginCard({ children }: { children: ReactNode }) {
  return (
    <div className="admin-login-card w-full overflow-hidden rounded-[1.35rem] border border-white/25 shadow-[0_28px_90px_rgba(0,0,0,0.55)] sm:rounded-[1.5rem]">
      {children}
    </div>
  )
}

function AdminLoginShell({ children }: { children: ReactNode }) {
  return (
    <div
      data-admin-site
      className={cn(
        'admin-login-page relative isolate flex min-h-[100dvh] w-full flex-col items-center justify-center',
        'px-4 py-8 sm:px-6 sm:py-10',
        'pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))]'
      )}
    >
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
        <img
          src={referenceAssets.venue.interior01}
          alt=""
          className="h-full w-full scale-105 object-cover object-center"
          loading="eager"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-navy/92 via-charcoal/88 to-navy/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(200,169,107,0.22),transparent_45%),radial-gradient(circle_at_85%_90%,rgba(248,246,240,0.12),transparent_40%)]" />
      </div>

      <div className="relative z-10 flex w-full max-w-[min(100%,24rem)] flex-col items-center sm:max-w-md">
        {children}
      </div>
    </div>
  )
}