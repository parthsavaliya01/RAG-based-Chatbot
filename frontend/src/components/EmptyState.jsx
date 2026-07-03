import { Sparkles, Terminal, FileSearch, Upload } from 'lucide-react'

const EmptyState = ({ activeChat, onCreateChat, onUploadClick }) => (
  <div className="flex min-h-[calc(100vh-90px)] flex-col items-center justify-center gap-8 rounded-3xl border border-white/10 bg-[#0f0f0f]/80 p-8 text-center shadow-xl backdrop-blur-xl">
    <div className="rounded-3xl bg-gradient-to-br from-accent/20 via-transparent to-transparent p-8">
      <h2 className="text-3xl font-semibold text-white">Welcome back to your AI assistant</h2>
      <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-400">Ask questions about your documents, explore uploads, and manage chats with a premium workspace built for fast decision making.</p>
    </div>

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[
        { icon: <Sparkles size={22} />, label: 'Try a quick prompt', text: 'Summarize the latest report.' },
        { icon: <Terminal size={22} />, label: 'Use keyboard shortcuts', text: 'Enter to send, Shift+Enter for newline.' },
        { icon: <FileSearch size={22} />, label: 'Search chats', text: 'Find recent threads instantly.' },
        { icon: <Upload size={22} />, label: 'Upload docs', text: 'PDF, DOCX, XLSX, TXT supported.' }
      ].map(card => (
        <div key={card.label} className="rounded-3xl border border-white/10 bg-[#131313] p-5 text-left">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-accent">{card.icon}</div>
          <h3 className="mt-4 text-lg font-semibold text-white">{card.label}</h3>
          <p className="mt-2 text-sm text-neutral-400">{card.text}</p>
        </div>
      ))}
    </div>

    <div className="flex flex-wrap items-center justify-center gap-3">
      <button onClick={onCreateChat} className="rounded-2xl bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover">Start a new chat</button>
      <button onClick={onUploadClick} className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm text-neutral-300 transition hover:border-accent hover:text-white">Upload a document</button>
    </div>
  </div>
)

export default EmptyState
