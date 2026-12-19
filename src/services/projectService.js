import { supabase } from '../lib/supabase'
import { projectRow } from '../utils/projectMapping.js'
export { projectToAnalysis } from '../utils/projectMapping.js'

async function currentUserId() {
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) throw new Error('Please log in to access your projects.')
  return data.user.id
}

function projectError(message, error) {
  if (import.meta.env.DEV) console.error('Project storage request failed', { code: error.code, message: error.message })
  return new Error(message)
}

export async function saveProject(projectData) {
  const userId = await currentUserId()
  const row = projectRow(projectData, userId)
  const { data, error } = await supabase.from('projects').insert(row).select().single()
  if (error) throw projectError('Couldn’t save this project. Please try again.', error)
  return data
}





export async function getProjects() {
  const userId = await currentUserId()
  const { data, error } = await supabase.from('projects').select('*')
    .eq('user_id', userId).order('created_at', { ascending: false })
  if (error) throw projectError('Couldn’t load your projects. Please try again.', error)
  return data || []
}

export async function getProject(id) {
  const userId = await currentUserId()
  const { data, error } = await supabase.from('projects').select('*')
    .eq('id', id).eq('user_id', userId).maybeSingle()
  if (error) throw projectError('Couldn’t load this project. Please try again.', error)
  if (!data) throw new Error('This project could not be found.')
  return data
}

export async function deleteProject(id) {
  const userId = await currentUserId()
  const { data, error } = await supabase.from('projects').delete()
    .eq('id', id).eq('user_id', userId).select('id').maybeSingle()
  if (error) throw projectError('Couldn’t delete this project. Please try again.', error)
  if (!data) throw new Error('This project could not be found.')
}
