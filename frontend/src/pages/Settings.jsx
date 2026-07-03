import { useEffect, useState } from 'react'
import { AdjustmentsHorizontal, Globe2, Moon, SunMedium, UserCog } from 'lucide-react'

const optionList = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' }
]

const Settings = () => {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark')
  const [language, setLanguage] = useState(localStorage.getItem('language') || 'English')
  const [temperature, setTemperature] = useState(Number(localStorage.getItem('temperature') || 0.7))
  const [topP, setTopP] = useState(Number(localStorage.getItem('topP') || 0.9))
  const [maxTokens, setMaxTokens] = useState(Number(localStorage.getItem('maxTokens') || 1200))
  const [streaming, setStreaming] = useState(localStorage.getItem('streaming') !== 'false')
  const [autoScroll, setAutoScroll] = useState(localStorage.getItem('autoScroll') !== 'false')
  const [autoRename, setAutoRename] = useState(localStorage.getItem('autoRename') !== 'false')
  const [deleteConfirm, setDeleteConfirm] = useState(localStorage.getItem('deleteConfirm') !== 'false')

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('light', theme === 'light')
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('language', language)
    localStorage.setItem('temperature', temperature.toString())
    localStorage.setItem('topP', topP.toString())
    localStorage.setItem('maxTokens', maxTokens.toString())
    localStorage.setItem('streaming', String(streaming))
    localStorage.setItem('autoScroll', String(autoScroll))
    localStorage.setItem('autoRename', String(autoRename))
    localStorage.setItem('deleteConfirm', String(deleteConfirm))
  }, [language, temperature, topP, maxTokens, streaming, autoScroll, autoRename, deleteConfirm])

  return (
    <main className="flex-1 overflow-y-auto bg-chat p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl sm:p-8">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-accent/10 text-accent">
              <UserCog size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-semibold text-white">Settings</h1>
              <p className="text-sm text-neutral-400">Customize your AI workspace and response experience.</p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-2">
            <section className="rounded-3xl border border-white/10 bg-[#111111] p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-white">Appearance</h2>
                  <p className="text-sm text-neutral-400">Theme and layout preferences.</p>
                </div>
                <AdjustmentsHorizontal className="text-accent" />
              </div>
              <div className="mt-6 space-y-4">
                <div className="space-y-2">
                  <p className="text-sm text-neutral-400">Theme</p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {optionList.map(option => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setTheme(option.value)}
                        className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${theme === option.value ? 'border-accent bg-accent/10 text-white' : 'border-white/10 bg-[#0f0f0f] text-neutral-300'}`}>
                        <p className="font-semibold">{option.label}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-[#0f0f0f] p-4">
                    <p className="text-sm text-neutral-400">Language</p>
                    <select value={language} onChange={e => setLanguage(e.target.value)} className="mt-3 w-full rounded-2xl border border-white/10 bg-[#111111] px-4 py-3 text-white outline-none">
                      <option>English</option>
                      <option>Español</option>
                      <option>Français</option>
                    </select>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#0f0f0f] p-4">
                    <p className="text-sm text-neutral-400">Stream responses</p>
                    <button onClick={() => setStreaming(current => !current)} className={`mt-3 inline-flex items-center justify-between w-full rounded-2xl px-4 py-3 text-sm ${streaming ? 'bg-accent/10 text-white' : 'bg-white/5 text-neutral-300'}`}>
                      <span>{streaming ? 'Enabled' : 'Disabled'}</span>
                      <span>{streaming ? 'On' : 'Off'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-white/10 bg-[#111111] p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-white">Safety & behavior</h2>
                  <p className="text-sm text-neutral-400">Response tuning and confirmation options.</p>
                </div>
                <Globe2 className="text-accent" />
              </div>
              <div className="mt-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm text-neutral-400" htmlFor="temperature">Temperature ({temperature.toFixed(1)})</label>
                  <input id="temperature" type="range" min="0" max="1" step="0.1" value={temperature} onChange={e => setTemperature(Number(e.target.value))} className="w-full" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-neutral-400" htmlFor="topP">Top P ({topP.toFixed(1)})</label>
                  <input id="topP" type="range" min="0" max="1" step="0.1" value={topP} onChange={e => setTopP(Number(e.target.value))} className="w-full" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-neutral-400" htmlFor="maxTokens">Max tokens</label>
                  <input id="maxTokens" type="number" min="256" max="4096" value={maxTokens} onChange={e => setMaxTokens(Number(e.target.value))} className="w-full rounded-2xl border border-white/10 bg-[#111111] px-4 py-3 text-white outline-none" />
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <section className="rounded-3xl border border-white/10 bg-[#111111] p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-white">Behavior</h2>
                <p className="text-sm text-neutral-400">Smooth chat controls and workflow.</p>
              </div>
              <Moon className="text-accent" />
            </div>
            <div className="mt-6 space-y-4">
              {[
                { label: 'Auto scroll', value: autoScroll, onToggle: () => setAutoScroll(curr => !curr) },
                { label: 'Auto rename chats', value: autoRename, onToggle: () => setAutoRename(curr => !curr) },
                { label: 'Delete confirmation', value: deleteConfirm, onToggle: () => setDeleteConfirm(curr => !curr) }
              ].map(item => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-[#0f0f0f] p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">{item.label}</p>
                    <p className="text-sm text-neutral-500">{item.value ? 'Enabled' : 'Disabled'}</p>
                  </div>
                  <button onClick={item.onToggle} className={`rounded-full px-4 py-2 text-sm ${item.value ? 'bg-accent/10 text-white' : 'bg-white/5 text-neutral-300'}`}>{item.value ? 'On' : 'Off'}</button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-[#111111] p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-white">Info</h2>
                <p className="text-sm text-neutral-400">System, privacy, and help resources.</p>
              </div>
              <SunMedium className="text-accent" />
            </div>
            <div className="mt-6 space-y-4 text-sm text-neutral-300">
              <div className="rounded-2xl border border-white/10 bg-[#0f0f0f] p-4">
                <p className="font-semibold text-white">Version</p>
                <p className="mt-2">v1.0.0</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0f0f0f] p-4">
                <p className="font-semibold text-white">Privacy</p>
                <p className="mt-2 text-neutral-400">Your data stays private and is only used for your AI sessions.</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0f0f0f] p-4">
                <p className="font-semibold text-white">Support</p>
                <p className="mt-2 text-neutral-400">Find help in your project docs or by contacting your operations team.</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export default Settings
