import { Bell, Bookmark, Folder, HelpCircle, LayoutDashboard, LogOut, Search, Settings, Star, Sidebar, Sparkles, UserCircle } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const menuSections = [
  {
    title: 'Workspace',
    items: [
      { label: 'New Chat', icon: Sparkles, to: '/chat' },
      { label: 'Search chats', icon: Search, to: '/chat' },
      { label: 'Recent chats', icon: Clock, to: '/chat' }
    ]
  },
  {
    title: 'Your space',
    items: [
      { label: 'Uploaded docs', icon: Folder, to: '/chat' },
      { label: 'Favorites', icon: Star, to: '/chat' },
      { label: 'Pinned', icon: Bookmark, to: '/chat' }
    ]
  },
  {
    title: 'Support',
    items: [
      { label: 'Settings', icon: Settings, to: '/settings' },
      { label: 'Help', icon: HelpCircle, to: '/chat' }
    ]
  }
]

const SidebarMenu = ({ className }) => {
  const location = useLocation()

  return (
    <div className={className}>
      {menuSections.map(section => (
        <div key={section.title} className="space-y-3">
          <p className="text-xs uppercase tracking-[0.28em] text-neutral-500">{section.title}</p>
          <div className="space-y-2">
            {section.items.map(item => {
              const Icon = item.icon
              const active = location.pathname === item.to
              return (
                <Link key={item.label} to={item.to} className={`group flex items-center gap-3 rounded-3xl px-4 py-3 text-sm transition ${active ? 'bg-white/10 text-white' : 'text-neutral-300 hover:bg-white/5 hover:text-white'}`}>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/5 text-accent transition group-hover:bg-accent/10"><Icon size={18} /></span>
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

export default SidebarMenu
