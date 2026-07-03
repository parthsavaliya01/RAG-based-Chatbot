import { Eye, EyeOff } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const strengthOf = password => {
  let score = 0
  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1
  return ['weak', 'medium', 'strong'][Math.max(0, score - 1)] || 'weak'
}

const SignUp = () => {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const strength = useMemo(() => strengthOf(form.password), [form.password])

  const update = event => setForm({ ...form, [event.target.name]: event.target.value })

  const submit = async event => {
    event.preventDefault()
    if (form.username.length < 3 || form.username.length > 30) return setError('Username must be 3-30 characters.')
    if (form.password.length < 8) return setError('Password must be at least 8 characters.')
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    setLoading(true)
    setError('')
    try {
      await signup(form.email, form.username, form.password)
      navigate('/signin', { state: { message: 'Account created! Please sign in.' } })
    } catch (err) {
      setError(err.response?.data?.detail || 'Sign up failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#0f0f0f] flex items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-xl border border-sidebar-border bg-[#1a1a1a] p-8 shadow-2xl">
        <h1 className="text-3xl font-bold text-accent text-center">DocChat</h1>
        <p className="mt-2 text-center text-sm text-neutral-400">Create your document workspace</p>
        {error && <p className="mt-5 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
        <label className="mt-6 block text-sm text-neutral-300">Username</label>
        <input name="username" className="mt-2 w-full rounded-lg border border-sidebar-border bg-chat-input px-4 py-3 text-white outline-none focus:border-accent" value={form.username} onChange={update} />
        <label className="mt-4 block text-sm text-neutral-300">Email</label>
        <input name="email" className="mt-2 w-full rounded-lg border border-sidebar-border bg-chat-input px-4 py-3 text-white outline-none focus:border-accent" value={form.email} onChange={update} type="email" />
        <label className="mt-4 block text-sm text-neutral-300">Password</label>
        <div className="mt-2 flex rounded-lg border border-sidebar-border bg-chat-input focus-within:border-accent">
          <input name="password" className="min-w-0 flex-1 bg-transparent px-4 py-3 text-white outline-none" value={form.password} onChange={update} type={showPassword ? 'text' : 'password'} />
          <button type="button" className="px-3 text-neutral-400 hover:text-white" onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </div>
        <div className="mt-2 h-1 rounded-full bg-neutral-700"><div className={`h-1 rounded-full ${strength === 'strong' ? 'w-full bg-accent' : strength === 'medium' ? 'w-2/3 bg-yellow-400' : 'w-1/3 bg-red-400'}`} /></div>
        <p className="mt-1 text-xs capitalize text-neutral-400">{strength} password</p>
        <label className="mt-4 block text-sm text-neutral-300">Confirm Password</label>
        <input name="confirm" className="mt-2 w-full rounded-lg border border-sidebar-border bg-chat-input px-4 py-3 text-white outline-none focus:border-accent" value={form.confirm} onChange={update} type="password" />
        <button disabled={loading} className="mt-6 w-full rounded-lg bg-accent px-4 py-3 font-semibold text-white hover:bg-accent-hover disabled:opacity-60">{loading ? 'Creating account...' : 'Sign Up'}</button>
        <p className="mt-5 text-center text-sm text-neutral-400">Already have an account? <Link className="text-accent hover:underline" to="/signin">Sign In</Link></p>
      </form>
    </main>
  )
}

export default SignUp
