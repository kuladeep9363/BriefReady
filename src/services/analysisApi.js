const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

export async function analyzeBrief(request) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ request }),
    })
  } catch {
    throw new Error('Couldn’t reach the BriefReady backend. Check that it’s running and try again.')
  }

  let payload
  try {
    payload = await response.json()
  } catch {
    throw new Error('The backend returned an unreadable response. Please try again.')
  }

  if (!response.ok) {
    throw new Error(payload?.error?.message || 'BriefReady couldn’t analyze this request. Please try again.')
  }

  return payload
}
