export type NoteColor = 'purple' | 'teal' | 'pink' | 'amber' | 'blue'

export interface Note {
  id: string
  title: string
  content: string
  color: NoteColor
  pinned: boolean
  reminder: string | null  // ISO datetime string
  createdAt: string
  updatedAt: string
}

const KEY = 'aura_notes'

export function loadNotes(): Note[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

export function saveNotes(notes: Note[]) {
  localStorage.setItem(KEY, JSON.stringify(notes))
}

export function createNote(partial: Partial<Note>): Note {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    title: '',
    content: '',
    color: 'purple',
    pinned: false,
    reminder: null,
    createdAt: now,
    updatedAt: now,
    ...partial,
  }
}

export const NOTE_COLORS: Record<NoteColor, { bg: string; glow: string; border: string; dot: string }> = {
  purple: { bg: 'rgba(139,92,246,0.08)', glow: 'rgba(139,92,246,0.15)', border: 'rgba(139,92,246,0.25)', dot: '#8b5cf6' },
  teal:   { bg: 'rgba(20,184,166,0.08)',  glow: 'rgba(20,184,166,0.15)',  border: 'rgba(20,184,166,0.25)',  dot: '#14b8a6' },
  pink:   { bg: 'rgba(236,72,153,0.08)',  glow: 'rgba(236,72,153,0.15)',  border: 'rgba(236,72,153,0.25)',  dot: '#ec4899' },
  amber:  { bg: 'rgba(245,158,11,0.08)',  glow: 'rgba(245,158,11,0.15)',  border: 'rgba(245,158,11,0.25)',  dot: '#f59e0b' },
  blue:   { bg: 'rgba(59,130,246,0.08)',  glow: 'rgba(59,130,246,0.15)',  border: 'rgba(59,130,246,0.25)',  dot: '#3b82f6' },
}
