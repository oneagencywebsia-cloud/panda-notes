import { supabase } from './supabase'
import type { Note } from './store'

export async function fetchNotes(userId: string): Promise<Note[]> {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('user_id', userId)
    .order('pinned', { ascending: false })
    .order('updated_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map(row => ({
    id: row.id,
    title: row.title,
    content: row.content,
    color: row.color,
    pinned: row.pinned,
    reminder: row.reminder,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }))
}

export async function upsertNote(note: Note, userId: string): Promise<void> {
  const { error } = await supabase.from('notes').upsert({
    id: note.id,
    user_id: userId,
    title: note.title,
    content: note.content,
    color: note.color,
    pinned: note.pinned,
    reminder: note.reminder,
    created_at: note.createdAt,
    updated_at: note.updatedAt,
  })
  if (error) throw error
}

export async function deleteNote(id: string): Promise<void> {
  const { error } = await supabase.from('notes').delete().eq('id', id)
  if (error) throw error
}
