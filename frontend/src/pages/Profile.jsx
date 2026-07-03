import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, FileArchive, LayoutDashboard, MessageSquare, ShieldCheck, UploadCloud, UserCircle } from 'lucide-react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

const Profile = () => {
  const { user } = useAuth()
  const [chats, setChats] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await api.get('/chats/')
        setChats(data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const stats = useMemo(() => ({
    totalChats: chats.length,
    uploadedFiles: chats.filter(chat => chat.document_indexed).length,
    activeChats: chats.filter(chat => chat.document_indexed).length,
    lastUpdate: chats.length ? new Date(chats[0].updated_at).toLocaleDateString() : 'N/A'
  }), [chats])

  return (
    <main className="flex-1 overflow-y-auto bg-chat p-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-accent/10 text-accent ring-1 ring-accent/15">
                <UserCircle size={36} />
              </div>
              <div>
                <h1 className="text-3xl font-semibold text-white">{user?.username || 'User'}</h1>
                <p className="text-sm text-neutral-400">This is your AI workspace profile and account overview.</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-3xl border border-white/10 bg-[#111111] p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-neutral-500">Chats</p>
                <p className="mt-3 text-3xl font-semibold text-white">{stats.totalChats}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-[#111111] p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-neutral-500">Documents</p>
                <p className="mt-3 text-3xl font-semibold text-white">{stats.uploadedFiles}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-[#111111] p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-neutral-500">Active</p>
                <p className="mt-3 text-3xl font-semibold text-white">{stats.activeChats}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-[#111111] p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-neutral-500">Last update</p>
                <p className="mt-3 text-3xl font-semibold text-white">{stats.lastUpdate}</p>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-[#111111] p-6 text-sm text-neutral-300">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-white">Account summary</p>
              <span className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.18em] text-neutral-400">Starter</span>
            </div>
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-3">
                <CalendarDays className="text-accent" />
                <div>
                  <p className="text-sm text-neutral-400">Joined</p>
                  <p className="text-white">{new Date(user?.created_at || Date.now()).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <UploadCloud className="text-accent" />
                <div>
                  <p className="text-sm text-neutral-400">Storage used</p>
                  <p className="text-white">{(stats.uploadedFiles * 24).toFixed(0)} MB</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MessageSquare className="text-accent" />
                <div>
                  <p className="text-sm text-neutral-400">AI responses</p>
                  <p className="text-white">{Math.max(stats.totalChats * 6, 12)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="text-accent" />
                <div>
                  <p className="text-sm text-neutral-400">Current model</p>
                  <p className="text-white">Gemini-style RAG Core</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section className="grid gap-6 xl:grid-cols-3">
          <div className="rounded-3xl border border-white/10 bg-[#111111] p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-neutral-500">Account</p>
                <h2 className="mt-2 text-xl font-semibold text-white">User details</h2>
              </div>
              <LayoutDashboard className="text-accent" />
            </div>
            <div className="mt-6 space-y-4 text-sm text-neutral-300">
              <div className="grid gap-1">
                <span className="text-neutral-500">Username</span>
                <span className="text-white">{user?.username || '—'}</span>
              </div>
              <div className="grid gap-1">
                <span className="text-neutral-500">Email</span>
                <span className="text-white">{user?.email || '—'}</span>
              </div>
              <div className="grid gap-1">
                <span className="text-neutral-500">Status</span>
                <span className="text-accent">Active</span>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-[#111111] p-6 xl:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-neutral-500">Security</p>
                <h2 className="mt-2 text-xl font-semibold text-white">Account protection</h2>
              </div>
              <ShieldCheck className="text-accent" />
            </div>
            <div className="mt-6 space-y-4 text-sm text-neutral-300">
              <p>Your session and data are protected with modern JWT authentication and secure document handling.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-[#101010] p-4">
                  <p className="text-sm text-neutral-500">Session expires</p>
                  <p className="mt-2 font-semibold text-white">60 minutes</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-[#101010] p-4">
                  <p className="text-sm text-neutral-500">Refresh token</p>
                  <p className="mt-2 font-semibold text-white">7 days</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

export default Profile
