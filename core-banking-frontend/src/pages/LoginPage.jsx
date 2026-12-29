import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch } from 'react-redux'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ShieldCheck, KeyRound, ScrollText, Lock } from 'lucide-react'
import { loginApi } from '../api/authApi'
import { setCredentials } from '../features/authSlice'

function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm()

  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const sessionEnded = searchParams.get('sessionEnded') === 'true'

  const onSubmit = async (data) => {
    setServerError('')
    setLoading(true)
    try {
      const response = await loginApi(data.email, data.password)
      const { token, name, role } = response.data
      dispatch(setCredentials({ token, name, role }))
      navigate('/dashboard')
    } catch (err) {
      setServerError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const features = [
    { icon: ShieldCheck, text: 'Secure, Role-Based Access' },
    { icon: KeyRound, text: 'Encrypted Banking Operations' },
    { icon: ScrollText, text: 'Full Audit & Compliance Trail' },
    { icon: Lock, text: 'Bank-Grade Data Security' },
  ]

  return (
    <div className="min-h-screen flex bg-app-bg">
      {/* Left navy brand panel */}
      <div className="hidden md:flex w-[38%] bg-navy text-white flex-col justify-between p-10">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">BankCore Console</h1>
          <p className="text-white/60 text-sm mt-1">Secure. Efficient. Reliable.</p>
          <p className="text-white/40 text-xs mt-6 uppercase tracking-widest">
            Next-Generation Internal Banking Management System
          </p>
        </div>

        <div className="space-y-5">
          {features.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center">
                <Icon size={18} />
              </div>
              <span className="text-sm text-white/80">{text}</span>
            </div>
          ))}
        </div>

        <p className="text-white/30 text-xs">© 2026 BankCore. All rights reserved.</p>
      </div>

      {/* Right login form */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Lock className="text-primary" size={22} />
            </div>
            <h2 className="font-heading text-xl font-bold text-text">Welcome Back!</h2>
            <p className="text-text-muted text-sm mt-1">Sign in to access your bank console</p>
          </div>

          {sessionEnded && (
            <p className="badge-warning text-sm rounded-lg px-3 py-2 mb-4 block bg-warning-bg text-warning border border-warning/20">
              Your session has ended. Please contact your administrator.
            </p>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1.5">Email</label>
              <input
                type="email"
                {...register('email', { required: 'Email is required' })}
                className="field w-full px-3.5 py-2.5 text-sm"
                placeholder="you@bank.com"
              />
              {errors.email && <p className="text-danger text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-sm font-medium text-text">Password</label>
              </div>
              <input
                type="password"
                {...register('password', { required: 'Password is required' })}
                className="field w-full px-3.5 py-2.5 text-sm"
                placeholder="••••••••"
              />
              {errors.password && <p className="text-danger text-xs mt-1">{errors.password.message}</p>}
            </div>

            {serverError && (
              <p className="text-danger text-sm bg-danger-bg rounded-lg px-3 py-2">{serverError}</p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-sm">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-xs text-text-muted mt-6">🔒 Authorized Employees Only</p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage