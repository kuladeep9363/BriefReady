import React, { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUp, Check, CircleHelp, Copy, FileDown, FileText, ListChecks, Mail, MessageCircleQuestion, Search, ShieldCheck } from 'lucide-react'
import { RequirementCard, SectionHeading, OriginalRequestCard, QuestionCard, Checklist, Reveal, Footer } from './Ui'
import { estimateProjectComplexity } from '../utils/complexity'
import { exportBriefPdf } from '../utils/exportBriefPdf'

async function copyText(text) { try { await navigator.clipboard.writeText(text); return true } catch { return false } }
function CopyQuestions({ questions }) {
  const [copied,setCopied]=useState(false)
  const click=async()=>{if(await copyText(questions.map((q,i)=>`${i+1}. ${q}`).join('\n'))){setCopied(true);setTimeout(()=>setCopied(false),1600)}}
  return <button className="utility-button questions-copy" onClick={click}>{copied?<Check size={14}/>:<Copy size={14}/>} {copied?'Copied':'Copy questions'}</button>
}

function EmailQuestions({ questions }) {
  const subject = 'Clarification Required for Project Requirements'
  const body = [
    'Hello,',
    '',
    'Thank you for sharing your project requirements.',
    '',
    'Before starting development, I would like to clarify a few points to ensure the project matches your expectations.',
    '',
    ...questions.map((question, index) => `${index + 1}. ${question}`),
    '',
    'Looking forward to your response.',
    '',
    'Thank you.',
  ].join('\n')
  return <a className="utility-button email-questions" href={`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}><Mail size={14}/> Email questions</a>
}

function HighlightedText({ text, query }) {
  if (!query.trim()) return text
  const lowerText = text.toLocaleLowerCase()
  const lowerQuery = query.toLocaleLowerCase()
  const segments = []
  let cursor = 0
  let match = lowerText.indexOf(lowerQuery, cursor)
  while (match !== -1) {
    if (match > cursor) segments.push(text.slice(cursor, match))
    segments.push(<mark key={`${match}-${segments.length}`}>{text.slice(match, match + query.length)}</mark>)
    cursor = match + query.length
    match = lowerText.indexOf(lowerQuery, cursor)
  }
  if (cursor < text.length) segments.push(text.slice(cursor))
  return segments
}

function BriefSearch({ brief, query, setQuery, editorRef, highlightRef }) {
  const matches = useMemo(() => {
    if (!query.trim()) return []
    const found = []
    const lowerBrief = brief.toLocaleLowerCase()
    const lowerQuery = query.toLocaleLowerCase()
    let cursor = 0
    while ((cursor = lowerBrief.indexOf(lowerQuery, cursor)) !== -1) {
      found.push(cursor)
      cursor += lowerQuery.length
    }
    return found
  }, [brief, query])
  const [activeMatch, setActiveMatch] = useState(0)

  const goToMatch = (index) => {
    if (!matches.length) return
    const nextIndex = (index + matches.length) % matches.length
    setActiveMatch(nextIndex)
    const editor = editorRef.current
    if (!editor) return
    editor.focus({ preventScroll: true })
    editor.setSelectionRange(matches[nextIndex], matches[nextIndex] + query.length)
  }

  const updateQuery = (value) => {
    setQuery(value)
    setActiveMatch(0)
    if (highlightRef.current) highlightRef.current.scrollTop = 0
    if (editorRef.current) editorRef.current.scrollTop = 0
  }

  return <div className="brief-search" role="search">
    <Search size={15} aria-hidden="true"/>
    <input value={query} onChange={event => updateQuery(event.target.value)} placeholder="Search in this brief" aria-label="Search generated project brief" />
    {query && <span className="brief-search-count">{matches.length ? `${activeMatch + 1} / ${matches.length}` : 'No matches'}</span>}
    <button className="brief-search-nav" onClick={() => goToMatch(activeMatch - 1)} disabled={!matches.length} aria-label="Previous match"><ArrowUp size={14}/></button>
    <button className="brief-search-nav" onClick={() => goToMatch(activeMatch + 1)} disabled={!matches.length} aria-label="Next match"><ArrowDown size={14}/></button>
  </div>
}
function RequirementSection({ title, eyebrow, detail, icon, tone, items, empty }) {
  const Icon = icon
  return <Reveal className={`result-block tone-${tone}`}><SectionHeading eyebrow={eyebrow} title={title} detail={detail} icon={Icon} tone={tone}/><div className={`requirement-group ${tone}`}><div className="requirement-list">{items.length ? items.map((item,i)=><RequirementCard key={item.title} item={item} tone={tone} index={i}/>) : <p className="group-empty">{empty || 'No items identified.'}</p>}</div></div></Reveal>
}

function ProjectSaveStatus({ state, onRetry }) {
  if (!state) return null
  return <div className="save-project-action">
    {state.status === 'saving' && <span role="status">Saving project automatically…</span>}
    {state.status === 'saved' && <span role="status"><Check size={14}/> Project saved. <Link to={`/projects/${state.project.id}`}>Open project</Link></span>}
    {state.status === 'error' && <><span className="save-project-error" role="alert">{state.message}</span><button type="button" className="utility-button" onClick={onRetry}>Retry save</button></>}
  </div>
}

export default function Results({ data, saveState, onRetrySave }) {
  const [brief,setBrief]=useState(data.brief)
  const [searchQuery,setSearchQuery]=useState('')
  const [copiedBrief,setCopiedBrief]=useState(false)
  const briefEditorRef=useRef(null)
  const briefHighlightRef=useRef(null)
  const complexity=useMemo(()=>estimateProjectComplexity(data),[data])
  const copyBrief=async()=>{if(await copyText(brief)){setCopiedBrief(true);setTimeout(()=>setCopiedBrief(false),1600)}}
  const syncBriefScroll=event=>{if(briefHighlightRef.current)briefHighlightRef.current.scrollTop=event.currentTarget.scrollTop}
  return <div className="results-wrap">
    <div className="results-head"><div className="results-index">ANALYSIS FILE <span>BR–01</span></div><h2>Here’s the shape<br/><em>of the work.</em></h2><p>A source-grounded view of what’s agreed, open, and still unknown.</p></div>
    <ProjectSaveStatus state={saveState} onRetry={onRetrySave} />
    <Reveal className="result-block source-block"><div className="step-label"><span>01</span> SOURCE</div><OriginalRequestCard request={data.original_request}/></Reveal>
    <Reveal className="result-block complexity-block"><div className="complexity-card"><div className="complexity-copy"><div className="complexity-eyebrow">EFFORT SNAPSHOT</div><h2>Project complexity</h2><p>{complexity.explanation}</p></div><div className="complexity-score" aria-label={`${complexity.level}, ${complexity.score} percent`}><strong>{complexity.score}<span>%</span></strong><span className="complexity-level">{complexity.level}</span></div></div></Reveal>
    <RequirementSection title="Confirmed" eyebrow="02 / EXPLICIT" detail="Directly stated. Supported by the client’s words." icon={Check} tone="confirmed" items={data.confirmed}/>
    <RequirementSection title="Unclear" eyebrow="03 / NEEDS A DECISION" detail="There’s a clue in the request, but a detail is unresolved." icon={CircleHelp} tone="unclear" items={data.unclear}/>
    <RequirementSection title="Missing" eyebrow="04 / NOT IN THE REQUEST" detail="These decisions were not included, so they stay open." icon={ShieldCheck} tone="missing" items={data.missing}/>
    <Reveal className="result-block tone-questions"><div className="section-tools"><SectionHeading eyebrow="05 / CONTINUE THE CONVERSATION" title="Questions to take back" detail="Resolve the edges before they become rework." icon={MessageCircleQuestion} tone="questions"/><div className="question-actions">{data.questions.length>0&&<><CopyQuestions questions={data.questions}/><EmailQuestions questions={data.questions}/></>}</div></div>{data.questions.length?<div className="questions-grid">{data.questions.map((q,i)=><QuestionCard key={q} question={q} index={i}/>)}</div>:<p className="empty-result">No clarification questions for this request.</p>}</Reveal>
    <Reveal className="result-block tone-brief"><div className="brief-panel"><div className="brief-panel-head"><SectionHeading eyebrow="06 / READY TO SHARE" title="Project brief" detail="Confirmed details only. Open decisions stay visible." icon={FileText} tone="brief"/><div className="brief-actions"><button className="utility-button" onClick={copyBrief}>{copiedBrief?<Check size={14}/>:<Copy size={14}/>} {copiedBrief?'Copied':'Copy brief'}</button><button className="utility-button" onClick={()=>exportBriefPdf(data,brief)}><FileDown size={14}/> Export PDF</button></div></div><div className="brief-meta"><span><span className="meta-indicator"/> EDITABLE DOCUMENT</span><span>{saveState?.status === 'saved' ? 'Saved snapshot · edits stay local' : 'Session edits'}</span></div><BriefSearch brief={brief} query={searchQuery} setQuery={setSearchQuery} editorRef={briefEditorRef} highlightRef={briefHighlightRef}/><div className={`brief-editor-wrap ${searchQuery?'is-searching':''}`}><div className="brief-highlight-layer" ref={briefHighlightRef} aria-hidden="true"><HighlightedText text={brief} query={searchQuery}/></div><textarea ref={briefEditorRef} className="brief-editor" value={brief} onChange={e=>setBrief(e.target.value)} onScroll={syncBriefScroll} aria-label="Editable project brief" spellCheck="false"/></div><div className="brief-footer"><span><ShieldCheck size={13}/> Unknowns are marked “To be confirmed”</span><span>{brief.length} characters</span></div></div></Reveal>
    <Reveal className="result-block tone-checklist"><SectionHeading eyebrow="07 / SCOPE SNAPSHOT" title="Deliverables checklist" detail="A shared starting point for agreeing what’s included." icon={ListChecks} tone="checklist"/>{data.checklist.length?<Checklist items={data.checklist}/>:<p className="empty-result">Deliverables remain to be confirmed.</p>}</Reveal>
    <Footer/>
  </div>
}
