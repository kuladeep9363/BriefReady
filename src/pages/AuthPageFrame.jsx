import React from 'react'
import { Link } from 'react-router-dom'
import './auth-pages.css'

export default function AuthPageFrame({ title, description, children, footer }) {
  return <div className="auth-screen">
    <header className="auth-header">
      <Link to="/" className="brand" aria-label="BriefReady home">
        <span className="brand-mark" aria-hidden="true"><span/><span/><span/><span/></span>
        <span>Brief<span className="brand-light">Ready</span></span>
      </Link>
      <Link to="/" className="auth-home-link">Back to home</Link>
    </header>
    <main className="auth-main">
      <div className="auth-card">
        <div className="auth-eyebrow"><span/> BRIEFREADY WORKSPACE</div>
        <h1>{title}</h1>
        <p className="auth-description">{description}</p>
        {children}
        <div className="auth-footer">{footer}</div>
      </div>
    </main>
  </div>
}
