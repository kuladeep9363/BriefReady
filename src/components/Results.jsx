import React, { useState } from 'react'
import { Check, CircleHelp, Copy, FileDown, FileText, ListChecks, MessageCircleQuestion, ShieldCheck } from 'lucide-react'
import { RequirementCard, SectionHeading, OriginalRequestCard, QuestionCard, Checklist, Reveal, Footer } from './Ui'

async function copyText(text) { try { await navigator.clipboard.writeText(text); return true } catch { return false } }
function CopyQuestions({ questions }) {
  const [copied,setCopied]=useState(false)
  const click=async()=>{if(await copyText(questions.map((q,i)=>`${i+1}. ${q}`).join('\n'))){setCopied(true);setTimeout(()=>setCopied(false),1600)}}
  return <button className="utility-button questions-copy" onClick={click}>{copied?<Check size={14}/>:<Copy size={14}/>} {copied?'Copied':'Copy questions'}</button>
}
function RequirementSection({ title, eyebrow, detail, icon, tone, items, empty }) {
  const Icon = icon
  return <Reveal className={`result-block tone-${tone}`}><SectionHeading eyebrow={eyebrow} title={title} detail={detail} icon={Icon} tone={tone}/><div className={`requirement-group ${tone}`}><div className="requirement-list">{items.length ? items.map((item,i)=><RequirementCard key={item.title} item={item} tone={tone} index={i}/>) : <p className="group-empty">{empty || 'No items identified.'}</p>}</div></div></Reveal>
}

export default function Results({ data }) {
  const [brief,setBrief]=useState(data.brief)
  return <div className="results-wrap">
    <div className="results-head"><div className="results-index">ANALYSIS FILE <span>BR–01</span></div><h2>Here’s the shape<br/><em>of the work.</em></h2><p>A source-grounded view of what’s agreed, open, and still unknown.</p></div>
    <Reveal className="result-block source-block"><div className="step-label"><span>01</span> SOURCE</div><OriginalRequestCard request={data.original_request}/></Reveal>
    <RequirementSection title="Confirmed" eyebrow="02 / EXPLICIT" detail="Directly stated. Supported by the client’s words." icon={Check} tone="confirmed" items={data.confirmed}/>
    <RequirementSection title="Unclear" eyebrow="03 / NEEDS A DECISION" detail="There’s a clue in the request, but a detail is unresolved." icon={CircleHelp} tone="unclear" items={data.unclear}/>
    <RequirementSection title="Missing" eyebrow="04 / NOT IN THE REQUEST" detail="These decisions were not included, so they stay open." icon={ShieldCheck} tone="missing" items={data.missing}/>
    <Reveal className="result-block tone-questions"><div className="section-tools"><SectionHeading eyebrow="05 / CONTINUE THE CONVERSATION" title="Questions to take back" detail="Resolve the edges before they become rework." icon={MessageCircleQuestion} tone="questions"/><span className="tool-wrap">{data.questions.length>0&&<CopyQuestions questions={data.questions}/>}</span></div>{data.questions.length?<div className="questions-grid">{data.questions.map((q,i)=><QuestionCard key={q} question={q} index={i}/>)}</div>:<p className="empty-result">No clarification questions for this request.</p>}</Reveal>
    <Reveal className="result-block tone-brief"><div className="brief-panel"><div className="brief-panel-head"><SectionHeading eyebrow="06 / READY TO SHARE" title="Project brief" detail="Confirmed details only. Open decisions stay visible." icon={FileText} tone="brief"/><div className="brief-actions"><button className="utility-button"><Copy size={14}/> Copy brief</button><button className="utility-button"><FileDown size={14}/> Export PDF</button></div></div><div className="brief-meta"><span><span className="meta-indicator"/> EDITABLE DOCUMENT</span><span>Unsaved session</span></div><textarea className="brief-editor" value={brief} onChange={e=>setBrief(e.target.value)} aria-label="Editable project brief" spellCheck="false"/><div className="brief-footer"><span><ShieldCheck size={13}/> Unknowns are marked “To be confirmed”</span><span>{brief.length} characters</span></div></div></Reveal>
    <Reveal className="result-block tone-checklist"><SectionHeading eyebrow="07 / SCOPE SNAPSHOT" title="Deliverables checklist" detail="A shared starting point for agreeing what’s included." icon={ListChecks} tone="checklist"/>{data.checklist.length?<Checklist items={data.checklist}/>:<p className="empty-result">Deliverables remain to be confirmed.</p>}</Reveal>
    <Footer/>
  </div>
}
