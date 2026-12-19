import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { Navbar } from '../components/Ui'
import Hero from '../components/Hero'
import Results from '../components/Results'
import { analyzeBrief } from '../services/analysisApi'
import { saveProject } from '../services/projectService'

export default function Dashboard() {
  const [request, setRequest] = useState('')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [light, setLight] = useState(false)
  const [saveState, setSaveState] = useState(null)
  const analysisRun = useRef(0)

  const persistAnalysis = async (analysis, run) => {
    if (run !== analysisRun.current) return
    setSaveState({ status: 'saving' })
    try {
      const project = await saveProject(analysis)
      if (run === analysisRun.current) setSaveState({ status: 'saved', project })
    } catch (saveError) {
      if (run === analysisRun.current) setSaveState({ status: 'error', message: saveError.message || 'Couldn’t save this project. Please try again.' })
    }
  }

  const runAnalysis = async () => {
    if (!request.trim()) { setError('Add a client request to get started.'); return }
    const run = ++analysisRun.current
    setError(''); setData(null); setSaveState(null); setLoading(true)
    let result
    try {
      result = await analyzeBrief(request)
    } catch (analysisError) {
      if (run === analysisRun.current) setError(analysisError.message || 'BriefReady couldn’t analyze this request. Please try again.')
    } finally {
      if (run === analysisRun.current) setLoading(false)
    }
    if (!result || run !== analysisRun.current) return
    setData(result)
    await persistAnalysis(result, run)
  }
  const reset = () => { analysisRun.current += 1; setData(null); setSaveState(null); setRequest(''); setLoading(false); setError(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }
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
      <AnimatePresence>{data && <motion.section id="results" className="results-section" initial={{ opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, ease: [.22, 1, .36, 1] }}><Results data={data} saveState={saveState} onRetrySave={() => { if (saveState?.status === 'error') persistAnalysis(data, analysisRun.current) }} /></motion.section>}</AnimatePresence>
    </main>
    {data && <button className="back-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"><ArrowUp size={16}/></button>}
  </div>
}


