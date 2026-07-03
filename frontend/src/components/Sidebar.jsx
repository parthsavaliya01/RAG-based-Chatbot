import { ChevronLeft, ChevronRight, Check, LogOut, Pencil, Plus, Search, Star, Settings, UserCircle } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'

const groupChats = chats => {
  const groups = { Today: [], Yesterday: [], 'Last 7 Days': [], Older: [] }
  const now = new Date()
  chats.forEach(chat => {
    const date = new Date(chat.updated_at)
    const days = Math.floor((now - date) / 86400000)
    if (days === 0) groups.Today.push(chat)
    else if (days === 1) groups.Yesterday.push(chat)
    else if (days <= 7) groups['Last 7 Days'].push(chat)
    else groups.Older.push(chat)
  })
  return groups
}

const categories = ['All', 'Today', 'Yesterday', 'Last 7 Days', 'Older']

const Sidebar = ({ chats, activeChatId, onNewChat, onDeleteChat, onRenameChat, user, onLogout }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [editingId, setEditingId] = useState(null)
  const [draftTitle, setDraftTitle] = useState('')
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem('favoriteChats') || '[]'))
  const [pinned, setPinned] = useState(() => JSON.parse(localStorage.getItem('pinnedChats') || '[]'))

  useEffect(() => {
    localStorage.setItem('favoriteChats', JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    localStorage.setItem('pinnedChats', JSON.stringify(pinned))
  }, [pinned])

  const filteredChats = useMemo(() => {
    return chats
      .filter(chat => {
        const term = search.toLowerCase()
        return (
          chat.title.toLowerCase().includes(term) ||
          chat.document_filename?.toLowerCase().includes(term)
        )
      })
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
  }, [chats, search])

  const groupedChats = useMemo(() => groupChats(filteredChats), [filteredChats])

  const activeChats = selectedCategory === 'All'
    ? groupedChats
    : { [selectedCategory]: groupedChats[selectedCategory] || [] }

  const pinnedChats = filteredChats.filter(chat => pinned.includes(chat.id))
  const favoriteChats = filteredChats.filter(chat => favorites.includes(chat.id))

  const startEdit = (event, chat) => {
    event.stopPropagation()
    setEditingId(chat.id)
    setDraftTitle(chat.title)
  }

  const saveEdit = async event => {
    event.stopPropagation()
    if (draftTitle.trim()) await onRenameChat(editingId, draftTitle.trim())
    setEditingId(null)
  }

  const toggleFavorite = id => {
    setFavorites(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
  }

  const togglePinned = id => {
    setPinned(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
  }

  return (
    <aside className={`flex h-screen flex-col border-r border-white/10 bg-[#07070b] text-white transition-all duration-300 ${collapsed ? 'w-20' : 'w-80'}`}>
      <div className="flex items-center justify-between gap-3 border-b border-white/10 p-4">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-3xl bg-accent/10 text-accent ring-1 ring-accent/15">
            <UserCircle size={20} />
          </div>
          {!collapsed && (
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-neutral-500">AI Workspace</p>
              <h1 className="text-lg font-semibold text-white">DocChat</h1>
            </div>
          )}
        </div>
        <button className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5 text-neutral-300 hover:bg-white/10" onClick={() => setCollapsed(value => !value)}>
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {!collapsed && (
        <div className="space-y-4 p-4">
          <button onClick={onNewChat} className="flex w-full items-center justify-center gap-2 rounded-3xl bg-accent px-4 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover">
            <Plus size={18} /> New chat
          </button>
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search chats"
              className="w-full rounded-3xl border border-white/10 bg-[#111318] py-3 pl-11 pr-4 text-sm text-neutral-100 outline-none placeholder:text-neutral-500 focus:border-accent"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <button key={category} type="button" onClick={() => setSelectedCategory(category)} className={`rounded-full px-3 py-2 text-xs font-medium transition ${selectedCategory === category ? 'bg-accent text-white' : 'bg-white/5 text-neutral-300 hover:bg-white/10'}`}>
                {category}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {pinnedChats.length > 0 && !collapsed && (
          <section className="mb-4 rounded-3xl bg-[#0f1016] p-4">
            <div className="mb-3 flex items-center justify-between text-sm uppercase tracking-[0.28em] text-neutral-500">
              <span>Pinned</span>
              <span className="text-accent">{pinnedChats.length}</span>
            </div>
            <div className="space-y-2">
              {pinnedChats.map(chat => (
                <div key={chat.id} className={`group flex cursor-pointer items-center gap-3 rounded-3xl border border-white/10 p-3 transition ${activeChatId === chat.id ? 'bg-accent/10' : 'bg-[#0c0d12] hover:border-accent'}`} onClick={() => navigate(`/chat/${chat.id}`)}>
                  <div className="h-10 w-10 rounded-2xl bg-accent/10 text-accent flex items-center justify-center">📌</div>
                  <div className="min-w-0 flex-1 text-sm text-neutral-100">{chat.title}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {favoriteChats.length > 0 && !collapsed && (
          <section className="mb-4 rounded-3xl bg-[#0f1016] p-4">
            <div className="mb-3 flex items-center justify-between text-sm uppercase tracking-[0.28em] text-neutral-500">
              <span>Favorites</span>
              <span className="text-accent">{favoriteChats.length}</span>
            </div>
            <div className="space-y-2">
              {favoriteChats.map(chat => (
                <div key={chat.id} className={`group flex cursor-pointer items-center gap-3 rounded-3xl border border-white/10 p-3 transition ${activeChatId === chat.id ? 'bg-accent/10' : 'bg-[#0c0d12] hover:border-accent'}`} onClick={() => navigate(`/chat/${chat.id}`)}>
                  <div className="h-10 w-10 rounded-2xl bg-accent/10 text-accent flex items-center justify-center">⭐</div>
                  <div className="min-w-0 flex-1 text-sm text-neutral-100">{chat.title}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {Object.entries(activeChats).map(([label, items]) => items.length > 0 && (
          <section key={label} className="mb-4 rounded-3xl bg-[#0f1016] p-4">
            <div className="mb-3 flex items-center justify-between text-sm uppercase tracking-[0.28em] text-neutral-500">
              <span>{label}</span>
              <span className="text-accent">{items.length}</span>
            </div>
            <div className="space-y-2">
              {items.map(chat => {
                const isActive = activeChatId === chat.id
                const isFavorite = favorites.includes(chat.id)
                const isPinned = pinned.includes(chat.id)
                return (
                  <div key={chat.id} className={`group rounded-3xl border border-white/10 bg-[#09090f] p-3 transition ${isActive ? 'ring-1 ring-accent' : 'hover:border-accent'}`}>
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5 text-accent">{isPinned ? '📌' : '💬'}</div>
                      <div className="min-w-0 flex-1">
                        <button type="button" className="w-full text-left text-sm font-semibold text-white" onClick={() => navigate(`/chat/${chat.id}`)}>{chat.title}</button>
                        <p className="mt-1 text-xs text-neutral-500 truncate">{chat.document_filename || new Date(chat.updated_at).toLocaleDateString()}</p>
                      </div>
                      {!collapsed && (
                        <div className="flex items-center gap-2 opacity-0 transition group-hover:opacity-100">
                          <button type="button" onClick={() => togglePinned(chat.id)} className={`rounded-2xl p-2 ${isPinned ? 'bg-accent/15 text-accent' : 'bg-white/5 text-neutral-300 hover:bg-white/10'}`}>📌</button>
                          <button type="button" onClick={() => toggleFavorite(chat.id)} className={`rounded-2xl p-2 ${isFavorite ? 'bg-accent/15 text-accent' : 'bg-white/5 text-neutral-300 hover:bg-white/10'}`}>⭐</button>
                          <button type="button" onClick={event => startEdit(event, chat)} className="rounded-2xl p-2 bg-white/5 text-neutral-300 hover:bg-white/10">✏️</button>
                          <button type="button" onClick={() => onDeleteChat(chat.id)} className="rounded-2xl p-2 bg-white/5 text-neutral-300 hover:bg-red-400/20">🗑️</button>
                        </div>
                      )}
                    </div>
                    {editingId === chat.id && (
                      <div className="mt-3 flex items-center gap-2">
                        <input
                          value={draftTitle}
                          autoFocus
                          onChange={event => setDraftTitle(event.target.value)}
                          onKeyDown={event => {
                            if (event.key === 'Enter') saveEdit(event)
                            if (event.key === 'Escape') setEditingId(null)
                          }}
                          className="flex-1 rounded-2xl border border-white/10 bg-[#07080d] px-3 py-2 text-sm text-white outline-none"
                        />
                        <button type="button" onClick={saveEdit} className="rounded-2xl bg-accent px-3 py-2 text-sm text-white">Save</button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        ))}
      </div>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-3xl bg-[#0e0f16] p-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-3xl bg-accent/10 text-accent">{user?.username?.[0]?.toUpperCase()}</div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user?.username}</p>
              <p className="truncate text-xs text-neutral-500">{user?.email}</p>
            </div>
          )}
        </div>
        {!collapsed && (
          <div className="mt-4 space-y-2">
            <Link to="/profile" className={`flex items-center gap-3 rounded-3xl border border-white/10 px-4 py-3 text-sm transition ${location.pathname === '/profile' ? 'bg-accent text-white' : 'text-neutral-300 hover:bg-white/5 hover:text-white'}`}>
              <UserCircle size={16} /> Profile
            </Link>
            <Link to="/settings" className={`flex items-center gap-3 rounded-3xl border border-white/10 px-4 py-3 text-sm transition ${location.pathname === '/settings' ? 'bg-accent text-white' : 'text-neutral-300 hover:bg-white/5 hover:text-white'}`}>
              <Settings size={16} /> Settings
            </Link>
            <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-neutral-300 hover:bg-red-500/10 hover:text-white">
              <LogOut size={16} /> Logout
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}

export default Sidebar
