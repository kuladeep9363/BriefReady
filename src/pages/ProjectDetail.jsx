import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import ProjectPageFrame from './ProjectPageFrame'
import Results from '../components/Results'
import { getProject, projectToAnalysis } from '../services/projectService'

export default function ProjectDetail() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setProject(null)
    getProject(id).then(item => { if (active) setProject(item) })
      .catch(err => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  return <ProjectPageFrame>
    <Link className="utility-button project-back" to="/projects"><ArrowLeft size={14}/> My Projects</Link>
    {loading && <div className="projects-message" role="status">Loading project…</div>}
    {error && <div className="projects-message" role="alert">{error}</div>}
    {project && <div className="saved-project-detail">
      <div className="projects-heading"><div><div className="complexity-eyebrow">SAVED PROJECT</div><h1>{project.title}</h1><p>Changes to the brief in this view stay in this session.</p></div></div>
      <Results data={projectToAnalysis(project)} />
    </div>}
  </ProjectPageFrame>
}
