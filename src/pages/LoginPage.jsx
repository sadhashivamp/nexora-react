import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useDispatch, useSelector } from 'react-redux'
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { useToast } from '@/components/ui/toast/useToast'
import { login, selectSessionExpired } from '@/features/auth/authSlice'
import { loginSchema } from '@/features/auth/loginSchema'

const DEMO_CREDENTIALS = { username: 'emilys', password: 'emilyspass' }

export default function LoginPage() {
  const dispatch = useDispatch()
  const toast = useToast()
  const [showPassword, setShowPassword] = useState(false)
  const sessionExpired = useSelector(selectSessionExpired)

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  })

  // handleSubmit validates first; onSubmit only runs with valid, trimmed values.
  async function onSubmit(values) {
    try {
      // unwrap() returns the payload, or throws the rejectWithValue value.
      const user = await dispatch(login(values)).unwrap()
      toast.success(`Welcome back, ${user.firstName}!`)
      // No navigate() here: PublicOnlyRoute sees status = 'authenticated' and redirects.
    } catch (error) {
      // 'root' errors belong to the whole form, not a single field.
      setError('root', { message: error.message ?? 'Sign in failed. Please try again.' })
    }
  }

  function fillDemoCredentials() {
    setValue('username', DEMO_CREDENTIALS.username, { shouldValidate: true })
    setValue('password', DEMO_CREDENTIALS.password, { shouldValidate: true })
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <title>Sign in · NEXORA</title>

      <aside className="hidden flex-col justify-between bg-brand-700 p-12 text-white lg:flex">
        <span className="text-xl font-bold tracking-tight">NEXORA</span>
        <div>
          <h2 className="text-3xl leading-tight font-semibold">
            Customers, products and orders in one place.
          </h2>
          <p className="mt-4 max-w-md text-brand-100">
            The enterprise management platform for teams that want clarity, not spreadsheets.
          </p>
        </div>
        <p className="flex items-center gap-2 text-sm text-brand-100">
          <ShieldCheck className="size-4" aria-hidden="true" /> Demo app · data from DummyJSON
        </p>
      </aside>

      <main className="relative flex items-center justify-center px-6 py-12">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-semibold tracking-tight">Sign in to NEXORA</h1>
          <p className="mt-1 text-sm text-muted">Welcome back. Enter your details to continue.</p>

          {/* noValidate: our Zod rules replace the browser's built-in validation bubbles */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 flex flex-col gap-4">
            {sessionExpired && !errors.root && (
              <p
                role="status"
                className="rounded-lg border border-amber-500/30 bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300"
              >
                Your session has expired. Please sign in again.
              </p>
            )}

            {errors.root && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/30 bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300"
              >
                {errors.root.message}
              </p>
            )}

            <Input
              label="Username"
              autoComplete="username"
              autoFocus
              error={errors.username?.message}
              {...register('username')}
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className="pr-10"
                error={errors.password?.message}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((show) => !show)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-8 right-2 rounded p-1 text-muted hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <Button
              type="submit"
              size="lg"
              isLoading={isSubmitting}
              leftIcon={<LockKeyhole className="size-4" aria-hidden="true" />}
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <Card className="mt-6">
            <Card.Content className="flex items-center justify-between gap-3 p-4">
              <p className="text-xs text-muted">
                Demo account: <code>emilys</code> / <code>emilyspass</code>
              </p>
              <Button variant="secondary" size="sm" onClick={fillDemoCredentials}>
                Fill
              </Button>
            </Card.Content>
          </Card>
        </div>
      </main>
    </div>
  )
}
