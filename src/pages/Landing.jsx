import React, { useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, FileText, Layers3, ListChecks, MessageSquareText, Sparkles } from 'lucide-react'
import '../landing.css'

const examples = [
  {
    request: 'We need a booking site for our studio. Clients should pick a time and get an email confirmation. We’re still deciding on payments.',
    confirmed: 'Clients can select a time slot',
    open: 'Are payments required at launch?'
  },
  {
    request: 'Our team needs a dashboard showing weekly sales. Let us filter by region. We haven’t settled on the data source.',
    confirmed: 'Filter weekly sales by region',
    open: 'Which data source will supply sales?'
  },
  {
    request: 'We want a newsletter signup on our homepage. Send a welcome email after signup. Not sure which email provider to use.',
    confirmed: 'Send a welcome email after signup',
    open: 'Which email provider should be used?'
  }
]

const features = [
  { icon: MessageSquareText, title: 'Start with their words', text: 'Paste the original client request and keep its context close.' },
  { icon: Layers3, title: 'Separate facts from gaps', text: 'See what’s confirmed, what’s unclear, and what still needs an answer.' },
  { icon: ListChecks, title: 'Leave with a brief', text: 'Shape a structured, editable brief and a practical next-step checklist.' }
]

function Mark() {
  return <span className="brand-mark" aria-hidden="true"><span/><span/><span/></span>
}

function Example() {
  const [index, setIndex] = useState(0)
  const example = examples[index]
  return <div className="landing-visual">
    <div className="visual-grid" aria-hidden="true"/>
    <div className="visual-window">
      <div className="visual-bar"><div className="window-dots"><i/><i/><i/></div><span>Brief preview</span><Sparkles size={14}/></div>
      <div className="visual-content">
        <div className="example-source" key={'source' + index}>
          <div className="example-label"><MessageSquareText size={14}/> CLIENT REQUEST</div>
          <p>“{example.request}”</p>
        </div>
        <div className="example-connector" aria-hidden="true"><span/><Sparkles size={13}/><span/></div>
        <div className="example-output" key={'output' + index}>
          <div className="example-label"><FileText size={14}/> STRUCTURED BRIEF</div>
          <div className="example-line"><span className="example-check"><Check size={13}/></span><div><small>Confirmed</small><strong>{example.confirmed}</strong></div></div>
          <div className="example-line"><span className="example-question">?</span><div><small>Open question</small><strong>{example.open}</strong></div></div>
        </div>
      </div>
    </div>
    <div className="example-controls"><span>Interactive example</span><div>{examples.map((_, i) => <button key={i} className={i === index ? 'selected' : ''} onClick={() => setIndex(i)} aria-label={'Show example ' + (i + 1)} aria-pressed={i === index}/>)}</div></div>
  </div>
}

export default function Landing() {
  return <div className="landing">
    <header className="landing-header">
      <nav className="landing-nav" aria-label="Main navigation">
        <a className="landing-brand" href="/"><Mark/>Brief<span>Ready</span></a>
        <div className="landing-links"><a href="#features">Features</a><a href="#workflow">Workflow</a></div>
        <a className="landing-nav-action" href="/workspace">Open workspace <ArrowUpRight size={15}/></a>
      </nav>
    </header>
    <main>
      <section className="landing-hero landing-container">
        <div className="landing-hero-copy">
          <div className="landing-eyebrow"><span/> AI BRIEF WORKSPACE</div>
          <h1>From client requests to <em>clear briefs.</em></h1>
          <p>Turn messy messages into structured project briefs. Keep the facts, surface the gaps, and move the conversation forward.</p>
          <div className="landing-actions"><a className="landing-primary" href="/workspace">Open workspace <ArrowRight size={17}/></a><a className="landing-secondary" href="#workflow">See how it works <ArrowDown size={15}/></a></div>
        </div>
        <Example/>
      </section>
      <section id="features" className="landing-section landing-container">
        <div className="section-overline">01 / FEATURES</div>
        <h2>Clarity at every step.</h2>
        <div className="landing-feature-grid">{features.map(({icon: Icon, title, text}) => <article className="landing-feature" key={title}><div className="landing-feature-icon"><Icon size={20}/></div><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>
      <section id="workflow" className="landing-section landing-container">
        <div className="section-overline">02 / WORKFLOW</div>
        <h2>How it works.</h2>
        <div className="landing-steps">{[
          ['01', 'Paste a request', 'Add the message exactly as your client sent it.'],
          ['02', 'Review the analysis', 'Inspect confirmed details and questions that need answers.'],
          ['03', 'Refine your brief', 'Edit the structured brief and use the checklist to plan next steps.']
        ].map(([n, title, text]) => <article key={n}><span>{n}</span><div><h3>{title}</h3><p>{text}</p></div></article>)}</div>
      </section>
      <section className="landing-container landing-cta-wrap"><div className="landing-cta"><div><div className="section-overline">03 / GET STARTED</div><h2>Make the next brief clearer.</h2><p>Bring your next client request into BriefReady.</p></div><a className="landing-primary" href="/workspace">Open workspace <ArrowRight size={17}/></a></div></section>
    </main>
    <footer className="landing-footer landing-container"><a className="landing-brand" href="/"><Mark/>Brief<span>Ready</span></a><span>Clear briefs. Better conversations.</span><a href="#top" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>Back to top ↑</a></footer>
  </div>
}


