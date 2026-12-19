import React from 'react'
import { Link } from 'react-router-dom'
import './pages.css'

export default function PageFrame({ title, description, children, footer }) {
  return <div className="simple-page">
    <header><Link to="/" className="simple-brand">Brief<span>Ready</span></Link><Link to="/">Back to home</Link></header>
    <main className="simple-card">
      <h1>{title}</h1><p>{description}</p>
      {children}
      {footer && <div className="simple-footer">{footer}</div>}
    </main>
  </div>
}
