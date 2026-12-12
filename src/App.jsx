import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { Navbar } from './components/Ui'
import Hero from './components/Hero'
import Results from './components/Results'
import { analyzeBrief } from './services/analysisApi'

export default function App() {
  const [request, setRequest] = useState('')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [light, setLight] = useState(false)
  const runAnalysis = async () => {
    if (!request.trim()) { setError('Add a client request to get started.'); return }
    setError(''); setData(null); setLoading(true)
    try {
      setData(await analyzeBrief(request))
    } catch (analysisError) {
      setError(analysisError.message || 'BriefReady couldn’t analyze this request. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  const reset = () => { setData(null); setRequest(''); setLoading(false); setError(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  useEffect(() => {
    const key = e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); if (!data && !loading) runAnalysis() } }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [request, data, loading])
  useEffect(() => {
    if (!data) return
    const scrollTimer = window.setTimeout(() => {
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 120)
    return () => window.clearTimeout(scrollTimer)
  }, [data])
  return <div className={`app-shell ${light ? 'theme-light' : ''}`}>
    <Navbar dark={!light} onToggleTheme={() => setLight(v => !v)} />
    <main>
      <Hero request={request} setRequest={v => { setRequest(v); setError('') }} onAnalyze={runAnalysis} loading={loading} error={error} resultReady={!!data} onReset={reset} />
      <AnimatePresence>{data && <motion.section id="results" className="results-section" initial={{ opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, ease: [.22, 1, .36, 1] }}><Results data={data} /></motion.section>}</AnimatePresence>
    </main>
    {data && <button className="back-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"><ArrowUp size={16}/></button>}
  </div>
}

