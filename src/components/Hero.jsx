import React, { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ClipboardPaste } from 'lucide-react'
import Button from './ui/button'
import { sampleRequest } from '../data/sampleRequest'
import { AnalysisLoader } from './Ui'

export default function Hero({ request, setRequest, onAnalyze, loading, error, resultReady, onReset }) {
  const area = useRef(null)
  useEffect(() => {
    const resize = () => {
      if (!area.current) return
      const hero = area.current.closest('.hero')
      const composer = area.current.closest('.composer')
      area.current.style.height = 'auto'
      const navHeight = document.querySelector('.nav-wrap')?.offsetHeight || 62
      const heroStyles = window.getComputedStyle(hero)
      const verticalPadding = parseFloat(heroStyles.paddingTop) + parseFloat(heroStyles.paddingBottom)
      const composerChrome = composer.offsetHeight - area.current.offsetHeight
      const available = Math.max(160, window.innerHeight - navHeight - verticalPadding - composerChrome - 12)
      const target = Math.min(window.innerHeight * (window.innerWidth < 680 ? .32 : .42), available)
      area.current.style.maxHeight = `${available}px`
      area.current.style.height = `${Math.min(available, Math.max(target, area.current.scrollHeight))}px`
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [request])
  if (resultReady) return <motion.section className="hero hero-condensed" id="top" initial={{ height: 'calc(100svh - 62px)' }} animate={{ height: '138px' }} transition={{ duration: .72, ease: [.22,1,.36,1] }}>
    <div className="condensed-inner"><div className="condensed-mark"><span className="signal-dot"/><span>ANALYSIS COMPLETE</span></div><p>{request}</p><button className="new-request-button" onClick={onReset}>New analysis <span>↗</span></button></div>
  </motion.section>
  return <motion.section className="hero" id="top" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .5 }}>
    <div className="hero-atmosphere"/><div className="workspace-grid" aria-hidden="true"/>
    <div className="hero-content">
      <motion.div className="hero-intro" initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .65, delay: .08 }}>
        <h1>Brief<span>Ready</span><i>.</i></h1>
        <p className="hero-description">Turn the “we’ll figure it out” into a clear next step. Your client’s words stay the source of truth.</p>
      </motion.div>
      <motion.div className={`composer ${loading ? 'composer-loading' : ''}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65, delay: .16 }}>
        <div className="composer-top"><div className="composer-label"><span className="live-indicator"/> CLIENT REQUEST <span className="label-divider">/</span> SOURCE TEXT</div><button className="sample-button" onClick={() => setRequest(sampleRequest)}><ClipboardPaste size={13}/> Load sample</button></div>
        <textarea ref={area} value={request} onChange={e => setRequest(e.target.value)} placeholder="Paste the message exactly as your client sent it…" maxLength={5000} aria-label="Client project request"/>
        <div className="composer-bottom"><span>{request.length.toLocaleString()} <span className="muted">/ 5,000</span></span><span className="composer-hint">No assumptions. Only what’s here.</span></div>
        {error && <p className="error-message">{error}</p>}
        <div className="composer-actions"><span className="privacy-note"><span className="privacy-lock">◈</span> Sent to your analysis service</span><Button className="analyze-button" onClick={onAnalyze} disabled={loading || !request.trim()}>{loading ? <>Reading the brief <span className="button-pulse"/></> : <>Analyze brief <ArrowUpRight size={16}/></>}</Button></div>
        <AnimatePresence>{loading && <AnalysisLoader key="analysis-loading"/>}</AnimatePresence>
      </motion.div>
    </div>
  </motion.section>
}


