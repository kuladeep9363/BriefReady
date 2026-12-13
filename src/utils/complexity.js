const FEATURE_PATTERNS = [
  ['booking', /\b(bookings?|reservations?|appointments?|scheduling)\b/i],
  ['commerce', /\b(e-?commerce|checkout|catalog|cart|orders?|inventory)\b/i],
  ['dashboard', /\b(dashboards?|admin panels?|analytics|reporting)\b/i],
  ['messaging', /\b(messaging|chat|comments?|notifications?|email alerts?)\b/i],
  ['content', /\b(content management|cms|blog|pages?|documentation)\b/i],
  ['accounts', /\b(user profiles?|accounts?|roles?|permissions?)\b/i],
  ['search', /\b(search|filtering|recommendations?)\b/i],
  ['uploads', /\b(file uploads?|media library|image uploads?)\b/i],
  ['maps', /\b(maps?|geolocation|location tracking)\b/i],
  ['payments', /\b(payments?|billing|subscriptions?|invoices?)\b/i],
]

const CAPABILITIES = [
  { key: 'authentication', pattern: /\b(auth(?:entication|orization)?|sign[ -]?in|login|OAuth|SSO)\b/i, points: 10 },
  { key: 'payments', pattern: /\b(payments?|Stripe|PayPal|billing|subscriptions?)\b/i, points: 12 },
  { key: 'AI', pattern: /\b(AI|artificial intelligence|machine learning|LLM|Gemini|OpenAI)\b/i, points: 12 },
  { key: 'integrations', pattern: /\b(integrations?|third[ -]?party|webhooks?|external services?)\b/i, points: 8 },
  { key: 'APIs', pattern: /\b(APIs?|REST|GraphQL|backend services?)\b/i, points: 8 },
  { key: 'dashboards', pattern: /\b(dashboards?|analytics|reporting)\b/i, points: 7 },
]

export function estimateProjectComplexity(data) {
  const requirements = [
    ...(data.confirmed || []).flatMap(({ title, description, evidence }) => [title, description, evidence]),
    ...(data.unclear || []).flatMap(({ title, reason, evidence }) => [title, reason, evidence]),
    ...(data.missing || []).flatMap(({ title, reason }) => [title, reason]),
  ].filter(Boolean).join(' ')
  const source = [data.original_request, requirements, data.brief].filter(Boolean).join(' ')

  const confirmedPoints = Math.min((data.confirmed || []).length * 3, 24)
  const unclearPoints = Math.min((data.unclear || []).length * 2, 12)
  const missingPoints = Math.min((data.missing || []).length * 3, 18)
  const modules = FEATURE_PATTERNS.filter(([, pattern]) => pattern.test(source))
  const modulePoints = Math.min(modules.length * 4, 24)
  const capabilities = CAPABILITIES.filter(({ pattern }) => pattern.test(source))
  const capabilityPoints = capabilities.reduce((sum, item) => sum + item.points, 0)
  const score = Math.min(100, confirmedPoints + unclearPoints + missingPoints + modulePoints + capabilityPoints)

  const level = score < 25 ? 'Simple' : score < 50 ? 'Moderate' : score < 75 ? 'Complex' : 'Highly Complex'
  const reasons = []
  if (modules.length > 1) reasons.push(`${modules.length} distinct feature areas`)
  if (capabilities.length) reasons.push(capabilities.map(({ key }) => key).join(', '))
  if ((data.unclear || []).length + (data.missing || []).length > 0) {
    reasons.push(`${(data.unclear || []).length + (data.missing || []).length} open decisions`)
  }

  return {
    score,
    level,
    explanation: reasons.length
      ? `${reasons.join(' · ')} shape the implementation effort.`
      : 'A focused feature set with few open decisions keeps the implementation straightforward.',
  }
}
