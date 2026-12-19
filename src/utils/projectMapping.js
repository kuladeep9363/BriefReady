function projectTitle(analysis) {
  const heading = analysis.brief?.split('\n')
    .map(line => line.trim().replace(/^#+\s*/, '').replace(/^\*\*|\*\*$/g, '').trim())
    .find(Boolean)
  const genericHeading = /^(?:generated\s+)?(?:project\s+)?brief\s*:?$/i.test(heading || '')
  return ((!genericHeading && heading) || analysis.confirmed?.[0]?.title || 'Untitled project').slice(0, 120)
}

export function projectRow(analysis, userId) {
  return {
    user_id: userId,
    title: projectTitle(analysis),
    original_request: analysis.original_request,
    confirmed_requirements: analysis.confirmed || [],
    unclear_requirements: analysis.unclear || [],
    missing_requirements: analysis.missing || [],
    client_questions: analysis.questions || [],
    checklist: analysis.checklist || [],
    generated_brief: { text: analysis.brief || '' },
  }
}

export function projectToAnalysis(project) {
  const brief = project.generated_brief
  return {
    original_request: project.original_request || '',
    confirmed: project.confirmed_requirements || [],
    unclear: project.unclear_requirements || [],
    missing: project.missing_requirements || [],
    questions: project.client_questions || [],
    checklist: project.checklist || [],
    brief: typeof brief === 'string' ? brief : brief?.text || '',
  }
}
