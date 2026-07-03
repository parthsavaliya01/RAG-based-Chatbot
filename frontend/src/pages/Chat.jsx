import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/axios'
import ChatWindow from '../components/ChatWindow'
import Sidebar from '../components/Sidebar'
import UploadModal from '../components/UploadModal'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'

const Chat = () => {
  const { chatId } = useParams()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [chats, setChats] = useState([])
  const [messages, setMessages] = useState([])
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [question, setQuestion] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const activeChat = useMemo(() => chats.find(chat => chat.id === chatId) || null, [chats, chatId])

  const fetchChats = async () => {
    const { data } = await api.get('/chats/')
    setChats(data)
  }

  const fetchMessages = async id => {
    const { data } = await api.get(`/chats/${id}/messages/`)
    setMessages(data)
  }

  useEffect(() => {
    fetchChats()
  }, [])

  useEffect(() => {
    if (chatId) fetchMessages(chatId)
    else setMessages([])
  }, [chatId])

  const createNewChat = async () => {
    const { data } = await api.post('/chats/', { title: 'New Chat' })
    setChats(current => [data, ...current])
    navigate(`/chat/${data.id}`)
    setShowUploadModal(true)
  }

  const sendMessage = async () => {
    const trimmed = question.trim()
    if (!trimmed || !chatId || isLoading) return
    const optimistic = { id: `tmp-${Date.now()}`, chat_id: chatId, role: 'user', content: trimmed, created_at: new Date().toISOString() }
    setMessages(current => [...current, optimistic])
    setQuestion('')
    setIsLoading(true)
    try {
      const { data } = await api.post(`/chats/${chatId}/messages/`, { content: trimmed })
      setMessages(current => [...current.filter(message => message.id !== optimistic.id), data.user_message, data.assistant_message])
      fetchChats()
    } catch (err) {
      setMessages(current => [...current.filter(message => message.id !== optimistic.id), { id: `err-${Date.now()}`, chat_id: chatId, role: 'assistant', content: err.response?.data?.detail || 'Request failed.', created_at: new Date().toISOString() }])
    } finally {
      setIsLoading(false)
    }
  }

  const deleteChat = async id => {
    await api.delete(`/chats/${id}`)
    setChats(current => current.filter(chat => chat.id !== id))
    if (id === chatId) navigate('/chat')
  }

  const renameChat = async (id, title) => {
    const { data } = await api.put(`/chats/${id}`, { title })
    setChats(current => current.map(chat => chat.id === id ? data : chat))
  }

  const deleteMessage = async id => {
    await api.delete(`/chats/${chatId}/messages/${id}`)
    setMessages(current => current.filter(message => message.id !== id))
    fetchChats()
  }

  const uploadSuccess = data => {
    setChats(current => current.map(chat => chat.id === chatId ? {
      ...chat,
      title: data.filename.replace(/\.[^.]+$/, ''),
      document_filename: data.filename,
      document_indexed: true
    } : chat))
    fetchChats()
  }

  return (
    <div className="flex h-screen overflow-hidden bg-chat text-white">
      <Sidebar chats={chats} activeChatId={chatId} onNewChat={createNewChat} onDeleteChat={deleteChat} onRenameChat={renameChat} user={user} onLogout={logout} />
      {activeChat ? (
        <ChatWindow
          activeChat={activeChat}
          messages={messages}
          onSendMessage={sendMessage}
          onUploadClick={() => setShowUploadModal(true)}
          onDeleteMessage={deleteMessage}
          isLoading={isLoading}
          question={question}
          setQuestion={setQuestion}
        />
      ) : (
        <div className="flex-1 overflow-hidden bg-chat p-6">
          <EmptyState onCreateChat={createNewChat} onUploadClick={() => setShowUploadModal(true)} />
        </div>
      )}
      <UploadModal chatId={chatId} isOpen={showUploadModal && Boolean(chatId)} onClose={() => setShowUploadModal(false)} onUploadSuccess={uploadSuccess} />
    </div>
  )
}

export default Chat
