import { Bot, Copy, MessageSquare, Trash2 } from 'lucide-react'
import MarkdownRenderer from './MarkdownRenderer'

const MessageBubble = ({ message, onDelete }) => {
  const isUser = message.role === 'user'
  const bubbleClass = isUser ? 'bg-[#15161b] text-white self-end rounded-[28px] rounded-br-[10px]' : 'bg-[#11131b] text-neutral-100 self-start rounded-[28px] rounded-bl-[10px]'

  return (
    <div className={`group relative mx-auto flex w-full max-w-4xl ${isUser ? 'justify-end' : 'justify-start'} px-4 py-2`}>      
      <div className={`min-w-[44px] ${isUser ? 'order-2' : 'order-1'}`}>
        <div className={`flex h-10 w-10 items-center justify-center rounded-3xl ${isUser ? 'bg-white/10 text-white' : 'bg-accent/10 text-accent'}`}>
          {isUser ? 'You' : <Bot size={18} />}
        </div>
      </div>
      <div className={`group relative flex-1 ${bubbleClass} p-5 shadow-lg shadow-black/10`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs uppercase tracking-[0.28em] text-neutral-500">{isUser ? 'User' : 'Assistant'}</span>
            <p className="mt-2 text-sm leading-6 text-neutral-300">{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
          <div className="hidden items-center gap-2 text-neutral-400 group-hover:flex">
            <button type="button" className="rounded-2xl p-2 hover:bg-white/10"><Copy size={16} /></button>
            <button type="button" onClick={() => onDelete(message.id)} className="rounded-2xl p-2 hover:bg-red-500/10"><Trash2 size={16} /></button>
          </div>
        </div>
        <div className="mt-4 text-sm leading-7 text-neutral-100">
          <MarkdownRenderer content={message.content} />
        </div>
        {!isUser && (
          <div className="mt-5 flex flex-wrap gap-3 text-xs text-neutral-400">
            <button className="rounded-full border border-white/10 bg-white/5 px-3 py-2 transition hover:border-accent hover:text-white">Regenerate</button>
            <button className="rounded-full border border-white/10 bg-white/5 px-3 py-2 transition hover:border-accent hover:text-white">Like</button>
            <button className="rounded-full border border-white/10 bg-white/5 px-3 py-2 transition hover:border-accent hover:text-white">Dislike</button>
          </div>
        )}
      </div>
    </div>
  )
}

export default MessageBubble
