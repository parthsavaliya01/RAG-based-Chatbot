import { FileText, Upload, X } from 'lucide-react'
import { useRef, useState } from 'react'
import api from '../api/axios'

const UploadModal = ({ chatId, isOpen, onClose, onUploadSuccess }) => {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const chooseFile = selected => {
    setError('')
    setFile(selected)
  }

  const upload = async () => {
    if (!file) return setError('Choose a document first.')
    setLoading(true)
    setError('')
    const formData = new FormData()
    formData.append('file', file)
    try {
      const { data } = await api.post(`/chats/${chatId}/upload/`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      setFile(null)
      onUploadSuccess(data)
      onClose()
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6">
      <div className="w-full max-w-xl rounded-[36px] border border-white/10 bg-[#0d0d12] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.35)] backdrop-blur-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-white">Upload document</h2>
            <p className="mt-2 text-sm text-neutral-400">Supported formats: PDF, DOCX, XLSX, TXT. Drag & drop or browse to upload.</p>
          </div>
          <button onClick={onClose} className="rounded-full border border-white/10 bg-white/5 p-3 text-neutral-400 transition hover:bg-white/10 hover:text-white"><X size={20} /></button>
        </div>
        <div
          onDragOver={event => { event.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={event => { event.preventDefault(); setDragging(false); chooseFile(event.dataTransfer.files[0]) }}
          onClick={() => inputRef.current?.click()}
          className={`mt-6 cursor-pointer rounded-[30px] border-2 border-dashed p-8 text-center transition ${dragging ? 'border-accent bg-accent/10' : 'border-white/10 bg-[#11131a]'}`}
        >
          <input ref={inputRef} hidden type="file" accept=".pdf,.docx,.xlsx,.txt" onChange={event => chooseFile(event.target.files[0])} />
          <Upload className="mx-auto text-accent" size={34} />
          <p className="mt-4 text-sm font-medium text-white">Drop your file here</p>
          <p className="mt-2 text-sm text-neutral-400">or click to browse and start a new conversation.</p>
        </div>
        {file && (
          <div className="mt-4 overflow-hidden rounded-3xl border border-white/10 bg-[#0b0b11] p-4">
            <div className="flex items-center gap-3">
              <FileText className="text-accent" size={24} />
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-white">{file.name}</div>
                <div className="mt-1 text-xs text-neutral-500">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
              </div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
              <div className={`h-full rounded-full bg-accent transition-all duration-500 ${loading ? 'w-96' : 'w-0'}`} />
            </div>
            <p className="mt-2 text-xs text-neutral-500">Ready to upload and index your document.</p>
          </div>
        )}
        {error && <p className="mt-4 rounded-2xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
        <button onClick={upload} disabled={loading} className="mt-5 w-full rounded-3xl bg-accent px-4 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60">{loading ? 'Indexing document...' : 'Upload document'}</button>
      </div>
    </div>
  )
}

export default UploadModal
