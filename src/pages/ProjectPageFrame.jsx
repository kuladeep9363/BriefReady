import React, { useState } from 'react'
import { Navbar } from '../components/Ui'
import './projects.css'

export default function ProjectPageFrame({ children }) {
  const [light, setLight] = useState(false)
  return <div className={`app-shell ${light ? 'theme-light' : ''}`}>
    <Navbar dark={!light} onToggleTheme={() => setLight(value => !value)} />
    <main className="projects-page">{children}</main>
  </div>
}
