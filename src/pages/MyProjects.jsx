import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, FileText, FolderOpen, Plus, Trash2 } from 'lucide-react'
import ProjectPageFrame from './ProjectPageFrame'
import { deleteProject, getProjects, projectToAnalysis } from '../services/projectService'

function formatDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
  }).format(date)
}

function ProjectCard({ project, confirming, deleting, onConfirm, onCancel, onDelete }) {
  const analysis = projectToAnalysis(project)
  const preview = (analysis.brief || analysis.original_request).replace(/\s+/g, ' ').trim()
  return <article className="saved-project-card">
    <div className="saved-project-icon"><FileText size={18}/></div>
    <div className="saved-project-date">{formatDate(project.created_at)}</div>
    <h2>{project.title}</h2>
    <p>{preview || 'No preview available.'}</p>
    {confirming ? <div className="project-confirm" role="group" aria-label="Confirm deletion">
      <span>Delete this project?</span>
      <button className="utility-button" onClick={onCancel} disabled={deleting}>Cancel</button>
      <button className="utility-button project-delete-confirm" onClick={onDelete} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete'}</button>
    </div> : <div className="saved-project-actions">
      <Link className="utility-button" to={`/projects/${project.id}`}>Open <ArrowRight size={14}/></Link>
      <button className="utility-button" onClick={onConfirm}><Trash2 size={14}/> Delete</button>
    </div>}
  </article>
}

export default function MyProjects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirmId, setConfirmId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    getProjects().then(items => { if (active) setProjects(items) })
      .catch(err => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [refresh])

  const removeProject = async (id) => {
    setDeletingId(id)
    setError('')
    try {
      await deleteProject(id)
      setProjects(items => items.filter(item => item.id !== id))
      setConfirmId(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  return <ProjectPageFrame>
    <div className="projects-heading">
      <div><div className="complexity-eyebrow">YOUR WORKSPACE</div><h1>My Projects</h1><p>Revisit the briefs you’ve saved.</p></div>
      <Link className="utility-button" to="/dashboard"><Plus size={15}/> New analysis</Link>
    </div>
    {error && <div className="projects-message" role="alert">{error} {!projects.length && <button className="utility-button" onClick={() => setRefresh(value => value + 1)}>Retry</button>}</div>}
    {loading ? <div className="projects-message" role="status">Loading your projects…</div> : !error && projects.length === 0 ? <div className="projects-empty">
      <FolderOpen size={24}/><h2>No saved projects yet.</h2><p>Analyze your first client brief.</p>
      <Link className="utility-button" to="/dashboard">Analyze a brief <ArrowRight size={14}/></Link>
    </div> : <div className="saved-project-grid">{projects.map(project => <ProjectCard key={project.id} project={project}
      confirming={confirmId === project.id} deleting={deletingId === project.id}
      onConfirm={() => setConfirmId(project.id)} onCancel={() => setConfirmId(null)} onDelete={() => removeProject(project.id)} />)}</div>}
  </ProjectPageFrame>
}
