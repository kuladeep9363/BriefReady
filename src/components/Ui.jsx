import React from 'react'
import { motion } from 'framer-motion'
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

const reveal = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: .52, ease: [.22,1,.36,1] } } }
export function Reveal({ children, className = '', delay = 0 }) { return <motion.section className={className} variants={reveal} initial="hidden" whileInView="show" viewport={{ once: true, amount: .12 }} transition={{ delay }}>{children}</motion.section> }
import { ArrowUpRight, Check, CircleHelp, ClipboardCheck, FileText, MessageCircleQuestion, ShieldCheck, Sparkles } from 'lucide-react'

/*export function Navbar({ dark, onToggleTheme }) {
  return <header className="nav-wrap"><nav className="navbar"><a href="#top" className="brand" aria-label="BriefReady home"><span className="brand-mark"><span/><span/><span/><span/></span><span>Brief<span className="brand-light">Ready</span></span></a><div className="nav-center"><span className="nav-pulse"/> REQUIREMENTS WORKSPACE</div><div className="nav-right"><a href="https://github.com/kuladeep9363/BriefReady" target="_blank" rel="noreferrer" className="icon-button github-link" aria-label="GitHub placeholder"><svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.09c-3.1.67-3.76-1.31-3.76-1.31-.5-1.28-1.24-1.62-1.24-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.15 1.7 1.15.99 1.69 2.59 1.2 3.22.91.1-.71.39-1.2.7-1.48-2.48-.28-5.08-1.24-5.08-5.53 0-1.22.44-2.22 1.15-3-.12-.29-.5-1.43.11-2.97 0 0 .94-.3 3.06 1.14a10.7 10.7 0 0 1 5.57 0c2.12-1.44 3.06-1.14 3.06-1.14.61 1.54.23 2.68.11 2.97.72.78 1.15 1.78 1.15 3 0 4.3-2.6 5.24-5.09 5.52.4.34.75 1.02.75 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg></a><button className="icon-button theme-button" onClick={onToggleTheme} aria-label="Toggle theme"><span>{dark ? '☼' : '◐'}</span></button><span className="avatar">B</span></div></nav></header>
} */

export function Navbar({ dark, onToggleTheme }) {

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <header className="nav-wrap">
      <nav className="navbar">

        <Link
          to={user ? "/dashboard" : "/"}
          className="brand" 
          aria-label="BriefReady home"
        >
          <span className="brand-mark">
            <span/>
            <span/>
            <span/>
            <span/>
          </span>

          <span>
            Brief<span className="brand-light">Ready</span>
          </span>
        </Link>


        <div className="nav-center">
          <span className="nav-pulse"/>
          REQUIREMENTS WORKSPACE
        </div>


        <div className="nav-right">

          <a
            href="https://github.com/kuladeep9363/BriefReady"
            target="_blank"
            rel="noreferrer"
            className="icon-button github-link"
            aria-label="GitHub"
          >
            <svg 
              viewBox="0 0 24 24" 
              fill="currentColor" 
              width="16" 
              height="16"
            >
              <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.09c-3.1.67-3.76-1.31-3.76-1.31-.5-1.28-1.24-1.62-1.24-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.15 1.7 1.15.99 1.69 2.59 1.2 3.22.91.1-.71.39-1.2.7-1.48-2.48-.28-5.08-1.24-5.08-5.53 0-1.22.44-2.22 1.15-3-.12-.29-.5-1.43.11-2.97 0 0 .94-.3 3.06 1.14a10.7 10.7 0 0 1 5.57 0c2.12-1.44 3.06-1.14 3.06-1.14.61 1.54.23 2.68.11 2.97.72.78 1.15 1.78 1.15 3 0 4.3-2.6 5.24-5.09 5.52.4.34.75 1.02.75 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/>
            </svg>
          </a>


          <button 
            className="icon-button theme-button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
          >
            <span>{dark ? "☼" : "◐"}</span>
          </button>


          {user ? (

            <>
              <button
                className="nav-auth-button"
                onClick={() => navigate("/dashboard")}
              >
                Dashboard
              </button>

              <Link className="nav-auth-button" to="/projects">My Projects</Link>


              <span className="user-email">
                {user.email}
              </span>


              <button
                className="nav-auth-button logout"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>

          ) : (

            <>
              <button
                className="nav-auth-button"
                onClick={() => navigate("/login")}
              >
                Login
              </button>


              <button
                className="nav-auth-button primary"
                onClick={() => navigate("/signup")}
              >
                Get Started
              </button>
            </>

          )}


        </div>

      </nav>
    </header>
  );
}

export function SectionHeading({ eyebrow, title, detail, icon: Icon, tone = 'default', number }) {
  return <div className={`section-heading ${tone}`}><div className="section-number">{number}</div><div className="heading-icon">{Icon && <Icon size={17} strokeWidth={1.7}/>}</div><div className="heading-copy"><div className="eyebrow">{eyebrow}</div><h2>{title}</h2>{detail && <p>{detail}</p>}</div></div>
}

export function AnalysisLoader() {
  return <motion.div className="loading-panel" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><div className="loader-topline"><span><Sparkles size={15}/> ANALYSIS IN PROGRESS</span><span>01—03</span></div><div className="loader-visual"><div className="waveform">{Array.from({length:48},(_,i)=><i key={i} style={{'--i':i}}/>)}</div><div className="loader-core"><Sparkles size={18}/></div><div className="loader-word">Listening for what’s said<br/><span>and what still needs to be asked.</span></div></div><div className="loading-steps"><span className="step-done"><Check size={12}/> Extracting what’s explicit</span><span className="step-current"><i/> Checking the open edges</span><span>Preparing a shareable brief</span></div><div className="load-bar"><i/></div></motion.div>
}

const icons = { confirmed: Check, unclear: CircleHelp, missing: ShieldCheck }
export function RequirementCard({ item, tone, index }) {
  const Icon = icons[tone] || Check
  const status = tone === 'confirmed' ? 'Confirmed' : tone === 'unclear' ? 'Unclear' : 'Missing'
  return <motion.article className={`requirement-card ${tone}`} initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.18}} transition={{delay:index*.055,duration:.42,ease:[.22,1,.36,1]}} whileHover={{y:-3}}><div className="req-icon"><Icon size={14}/></div><div className="req-content"><div className="req-overline"><span>{status}</span><span>{String(index+1).padStart(2,'0')}</span></div><h3>{item.title}</h3>{item.description && <p>{item.description}</p>}{item.reason && <p>{item.reason}</p>}{item.evidence && <blockquote className="evidence"><span className="quote-mark">“</span>{item.evidence.replace(/^“|”$/g,'')}</blockquote>}</div><div className="req-status">{status}</div></motion.article>
}

export function OriginalRequestCard({ request }) {
  return <details className="original-card" open><summary><div className="original-summary-icon"><FileText size={16}/></div><div className="original-title"><strong>Original request</strong><span>Source material · {request.length} characters</span></div><span className="expand-label">Collapse <span>⌄</span></span></summary><div className="original-body"><p>{request}</p><div className="source-note"><ShieldCheck size={14}/> All classifications are tied to this source. Nothing is assumed.</div></div></details>
}

export function QuestionCard({ question, index }) {
  return <motion.div className="question-card" initial={{opacity:0,y:13}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:index*.045}}><span className="question-number">{String(index+1).padStart(2,'0')}</span><p>{question}</p><ArrowUpRight size={15} className="question-arrow"/></motion.div>
}

export function Checklist({ items }) {
  return <div className="checklist-grid">{items.map((item,i)=>{const completed = item.completed ?? item.status === 'Confirmed'; const status = item.status || (completed ? 'Complete' : 'To do'); return <motion.div key={item.title} className="checklist-card" initial={{opacity:0,y:12}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*.06}}><div className={`checklist-icon ${completed?'is-confirmed':''}`}>{completed?<Check size={15}/>:<ClipboardCheck size={15}/>}</div><div className="checklist-copy"><strong>{item.title}</strong>{item.detail && <span>{item.detail}</span>}</div><span className={`status-pill ${completed?'status-green':''}`}>{status}</span></motion.div>})}</div>
}

export function Footer() { return <footer className="footer"><a href="#top" className="brand footer-brand"><span className="brand-mark"><span/><span/><span/><span/></span><span>Brief<span className="brand-light">Ready</span></span></a><span>Facts stay facts. Unknowns stay visible.</span><span className="footer-version">BUILT FOR BETTER BRIEFS</span></footer> }

