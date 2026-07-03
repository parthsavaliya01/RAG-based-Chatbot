import { Loader2, Send, Sparkles, Upload, Wand2 } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import MessageBubble from './MessageBubble'

const ChatWindow = ({ activeChat, messages, onSendMessage, onUploadClick, onDeleteMessage, isLoading, question, setQuestion }) => {
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`
    }
  }, [question])

  const submit = event => {
    event.preventDefault()
    onSendMessage()
  }

  const onKeyDown = event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      onSendMessage()
    }
    if ((event.key === 'Enter' && (event.ctrlKey || event.metaKey)) && !event.shiftKey) {
      event.preventDefault()
      onSendMessage()
    }
  }

  const promptSummary = useMemo(() => {
    const title = activeChat?.title ?? 'your document'
    return `Ask something about ${title}`
  }, [activeChat])

  if (!activeChat) {
    return <main className="flex flex-1 items-center justify-center bg-chat p-6 text-neutral-400">Select a chat or start a new conversation to get going.</main>
  }

  if (!activeChat.document_indexed) {
    return (
      <main className="flex flex-1 items-center justify-center bg-chat p-6">
        <div className="max-w-xl rounded-3xl border border-white/10 bg-[#0d0d12]/80 p-10 text-center shadow-2xl backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-accent/10 text-accent">
            <Upload size={28} />
          </div>
          <h2 className="mt-6 text-3xl font-semibold text-white">Upload your document</h2>
          <p className="mt-3 text-sm leading-6 text-neutral-400">Power your chat with a PDF, DOCX, XLSX, or TXT file. The assistant will use the document to answer accurately.</p>
          <button onClick={onUploadClick} className="mt-8 inline-flex items-center gap-2 rounded-3xl bg-accent px-6 py-3 font-semibold text-white transition hover:bg-accent-hover">
            <Upload size={18} /> Upload Document
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="flex flex-1 flex-col bg-chat">
      <div className="border-b border-white/10 px-6 py-5 backdrop-blur-xl">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">Active conversation</p>
            <h1 className="mt-2 text-2xl font-semibold text-white">{activeChat.title}</h1>
            <p className="mt-1 text-sm text-neutral-400">{activeChat.document_filename || `Chat ID: ${activeChat.id}`}</p>
          </div>
          <button onClick={onUploadClick} className="inline-flex items-center gap-2 rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white transition hover:bg-white/10">
            <Upload size={16} /> Upload new doc
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5">
        <div className="mx-auto flex max-w-5xl flex-col gap-4">
          {messages.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-[#0b0b10]/70 p-10 text-center text-neutral-300 shadow-xl">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-accent/10 text-accent">
                <Sparkles size={24} />
              </div>
              <h2 className="mt-6 text-2xl font-semibold text-white">Ready for your first question</h2>
              <p className="mt-3 text-sm leading-6 text-neutral-400">Ask anything about your uploaded document and get accurate, context-aware answers.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map(message => <MessageBubble key={message.id} message={message} onDelete={onDeleteMessage} />)}
              {isLoading && (
                <div className="rounded-3xl border border-dashed border-white/10 bg-[#0d0d14] p-6 text-center text-neutral-400">
                  <div className="flex items-center justify-center gap-3 text-sm text-white">
                    <Loader2 className="animate-spin" size={18} /> Thinking...
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <form onSubmit={submit} className="border-t border-white/10 bg-[#0e0e14] px-6 py-4">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 rounded-3xl border border-white/10 bg-[#0d0d13]/80 p-4 shadow-inner">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-neutral-400">{promptSummary}</p>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-neutral-500">
              <span>Enter to send</span>
              <span>Shift+Enter for new line</span>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <textarea
              ref={textareaRef}
              value={question}
              onChange={event => setQuestion(event.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              placeholder="Type your message here..."
              className="min-h-[4rem] flex-1 resize-none rounded-3xl border border-white/10 bg-[#0b0b0f] px-4 py-4 text-sm text-white outline-none placeholder:text-neutral-500 focus:border-accent"
            />
            <div className="flex flex-col gap-2 sm:w-56">
              <button type="submit" disabled={isLoading || !question.trim()} className="inline-flex items-center justify-center gap-2 rounded-3xl bg-accent px-5 py-4 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60">
                <Send size={16} /> Send
              </button>
              <button type="button" onClick={onUploadClick} className="inline-flex items-center justify-center gap-2 rounded-3xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-neutral-300 transition hover:border-accent hover:text-white">
                <Upload size={16} /> Attach document
              </button>
            </div>
          </div>
        </div>
      </form>
    </main>
  )
}

export default ChatWindow
