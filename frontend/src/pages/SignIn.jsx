import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const SignIn = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const success = location.state?.message

  const submit = async event => {
    event.preventDefault()
    if (!email || !password) {
      setError('Email and password are required.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await login(email, password)
      navigate('/chat')
    } catch (err) {
      setError(err.response?.data?.detail || 'Sign in failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#0f0f0f] flex items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-xl border border-sidebar-border bg-[#1a1a1a] p-8 shadow-2xl">
        <h1 className="text-3xl font-bold text-accent text-center">DocChat</h1>
        <p className="mt-2 text-center text-sm text-neutral-400">Sign in to your document workspace</p>
        {success && <p className="mt-5 rounded-lg bg-accent/10 p-3 text-sm text-accent">{success}</p>}
        {error && <p className="mt-5 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
        <label className="mt-6 block text-sm text-neutral-300">Email</label>
        <input className="mt-2 w-full rounded-lg border border-sidebar-border bg-chat-input px-4 py-3 text-white outline-none focus:border-accent" value={email} onChange={e => setEmail(e.target.value)} type="email" />
        <label className="mt-4 block text-sm text-neutral-300">Password</label>
        <div className="mt-2 flex rounded-lg border border-sidebar-border bg-chat-input focus-within:border-accent">
          <input className="min-w-0 flex-1 bg-transparent px-4 py-3 text-white outline-none" value={password} onChange={e => setPassword(e.target.value)} type={showPassword ? 'text' : 'password'} />
          <button type="button" className="px-3 text-neutral-400 hover:text-white" onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
        </div>
        <button disabled={loading} className="mt-6 w-full rounded-lg bg-accent px-4 py-3 font-semibold text-white hover:bg-accent-hover disabled:opacity-60">{loading ? 'Signing in...' : 'Sign In'}</button>
        <p className="mt-5 text-center text-sm text-neutral-400">No account? <Link className="text-accent hover:underline" to="/signup">Sign Up</Link></p>
      </form>
    </main>
  )
}

export default SignIn
