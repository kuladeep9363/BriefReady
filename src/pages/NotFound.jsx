import React from 'react'
import { Link } from 'react-router-dom'
import PageFrame from './PageFrame'

export default function NotFound() {
  return <PageFrame title="Page not found" description="The page you’re looking for isn’t here." footer={<Link to="/">Return home</Link>}/>
}
