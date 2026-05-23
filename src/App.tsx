import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import { Plus, Search, Pin, StickyNote, Bell, LogOut } from 'lucide-react'
import { AuraBackground } from './components/AuraBackground'
import { PandaLogo } from './components/PandaLogo'
import { NoteCard } from './components/NoteCard'
import { NoteModal } from './components/NoteModal'
import { LoginScreen } from './components/LoginScreen'
import type { Note } from './lib/store'
import { createNote } from './lib/store'
import { supabase } from './lib/supabase'
import { fetchNotes, upsertNote, deleteNote } from './lib/notes'
import { soundCreate, soundTap, soundDelete } from './lib/sounds'
import type { User } from './lib/supabase'

type Filter = 'all' | 'pinned' | 'reminders'

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [activeNote, setActiveNote] = useState<Note | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [loading, setLoading] = useState(true)

  // Auth listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  // Load notes when user logs in
  useEffect(() => {
    if (!user) { setNotes([]); return }
    fetchNotes(user.id).then(setNotes).catch(console.error)
  }, [user])

  // Notification reminders
  useEffect(() => {
    if (!('Notification' in window)) return
    const timers: ReturnType<typeof setTimeout>[] = []
    notes.forEach(note => {
      if (!note.reminder) return
      const ms = new Date(note.reminder).getTime() - Date.now()
      if (ms <= 0 || ms > 24 * 60 * 60 * 1000) return
      timers.push(setTimeout(() => {
        if (Notification.permission === 'granted') {
          new Notification(`PANDA · ${note.title || 'Nota'}`, { body: note.content.slice(0, 80) || 'Recordatorio' })
          soundCreate()
        }
      }, ms))
    })
    return () => timers.forEach(clearTimeout)
  }, [notes])

  const filtered = useMemo(() => {
    let list = [...notes]
    if (filter === 'pinned') list = list.filter(n => n.pinned)
    if (filter === 'reminders') list = list.filter(n => n.reminder)
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q))
    }
    return [...list.filter(n => n.pinned), ...list.filter(n => !n.pinned)]
  }, [notes, filter, search])

  const handleNew = () => {
    soundCreate()
    if ('Notification' in window) Notification.requestPermission()
    const note = createNote({})
    setNotes(prev => [note, ...prev])
    setActiveNote(note)
  }

  const handleSave = useCallback(async (updated: Note) => {
    setNotes(prev => prev.map(n => n.id === updated.id ? updated : n))
    if (user) await upsertNote(updated, user.id).catch(console.error)
  }, [user])

  const handleSaveAndClose = useCallback(async (updated: Note) => {
    setNotes(prev => prev.map(n => n.id === updated.id ? updated : n))
    if (user) await upsertNote(updated, user.id).catch(console.error)
    setActiveNote(null)
  }, [user])

  const handleDelete = async (id: string) => {
    soundDelete()
    setNotes(prev => prev.filter(n => n.id !== id))
    if (activeNote?.id === id) setActiveNote(null)
    await deleteNote(id).catch(console.error)
  }

  const handlePin = async (id: string) => {
    soundTap()
    const updated = notes.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n)
    setNotes(updated)
    const note = updated.find(n => n.id === id)
    if (note && user) await upsertNote(note, user.id).catch(console.error)
  }

  const NAV: { id: Filter; icon: React.ReactNode; label: string }[] = [
    { id: 'all',       icon: <StickyNote size={14} />, label: 'Todas' },
    { id: 'pinned',    icon: <Pin size={14} />,        label: 'Fijadas' },
    { id: 'reminders', icon: <Bell size={14} />,       label: 'Recordatorios' },
  ]

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#07090f' }}>
      <AuraBackground />
      <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity }}>
        <PandaLogo size={56} />
      </motion.div>
    </div>
  )

  if (!user) return <LoginScreen />

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <AuraBackground />
      <div style={{ position: 'relative', zIndex: 10, maxWidth: 680, margin: '0 auto', padding: '0 20px', display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

        {/* Header */}
        <motion.header initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ paddingTop: 32, paddingBottom: 24 }}>

          {/* Logo row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <motion.div
                animate={{ filter: ['drop-shadow(0 0 6px rgba(139,92,246,0.4))', 'drop-shadow(0 0 16px rgba(139,92,246,0.7))', 'drop-shadow(0 0 6px rgba(139,92,246,0.4))'] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <PandaLogo size={40} />
              </motion.div>
              <div>
                <h1 style={{ fontWeight: 900, color: '#fff', fontSize: 20, letterSpacing: '-0.5px', lineHeight: 1 }}>PANDA</h1>
                <p style={{ fontSize: 9, letterSpacing: '0.2em', color: '#374151', marginTop: 3 }}>TUS IDEAS, EN CALMA</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 0 24px rgba(139,92,246,0.45)' }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNew}
                style={{
                  display: 'flex', alignItems: 'center', gap: 7,
                  padding: '9px 16px', borderRadius: 12,
                  background: 'linear-gradient(135deg, rgba(139,92,246,0.55), rgba(20,184,166,0.35))',
                  border: '1px solid rgba(139,92,246,0.4)', color: '#fff',
                  fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                }}
              >
                <Plus size={15} /> Nueva nota
              </motion.button>

              {/* Avatar + logout */}
              <div style={{ position: 'relative' }}>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => { soundTap(); supabase.auth.signOut() }}
                  title="Cerrar sesión"
                  style={{
                    width: 34, height: 34, borderRadius: 10, cursor: 'pointer',
                    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  {user.user_metadata?.avatar_url
                    ? <img src={user.user_metadata.avatar_url} style={{ width: 34, height: 34, objectFit: 'cover' }} alt="avatar" />
                    : <LogOut size={14} color="#6b7280" />
                  }
                </motion.button>
              </div>
            </div>
          </div>

          {/* Search */}
          <div style={{ position: 'relative', marginBottom: 12 }}>
            <Search size={13} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#374151' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar..."
              style={{
                width: '100%', paddingLeft: 32, paddingRight: 14, paddingTop: 9, paddingBottom: 9,
                borderRadius: 11, fontSize: 13, color: '#fff', boxSizing: 'border-box',
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
              }}
            />
          </div>

          {/* Filters */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {NAV.map(nav => (
              <motion.button
                key={nav.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => { soundTap(); setFilter(nav.id) }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  padding: '5px 11px', borderRadius: 9, fontSize: 12, fontWeight: 500,
                  cursor: 'pointer', fontFamily: 'inherit',
                  background: filter === nav.id ? 'rgba(139,92,246,0.18)' : 'rgba(255,255,255,0.03)',
                  border: filter === nav.id ? '1px solid rgba(139,92,246,0.4)' : '1px solid rgba(255,255,255,0.06)',
                  color: filter === nav.id ? '#c4b5fd' : '#4b5563',
                }}
              >
                {nav.icon}{nav.label}
              </motion.button>
            ))}
            <span style={{ marginLeft: 'auto', fontSize: 11, color: '#1f2937' }}>
              {filtered.length} {filtered.length === 1 ? 'nota' : 'notas'}
            </span>
          </div>
        </motion.header>

        {/* Grid */}
        <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 40 }}>
          <LayoutGroup>
            <AnimatePresence mode="popLayout">
              {filtered.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 280, gap: 16 }}
                >
                  <motion.div
                    animate={{ y: [0, -10, 0], opacity: [0.4, 0.8, 0.4] }}
                    transition={{ duration: 3.5, repeat: Infinity }}
                  >
                    <PandaLogo size={68} />
                  </motion.div>
                  <p style={{ color: '#1f2937', fontSize: 13 }}>
                    {search ? 'Sin resultados' : 'Crea tu primera nota 🐼'}
                  </p>
                </motion.div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {filtered.map((note, i) => (
                    <NoteCard
                      key={note.id} note={note} index={i}
                      onClick={() => { soundTap(); setActiveNote(note) }}
                      onDelete={handleDelete}
                      onPin={handlePin}
                    />
                  ))}
                </div>
              )}
            </AnimatePresence>
          </LayoutGroup>
        </div>
      </div>

      <NoteModal note={activeNote} onSave={handleSave} onClose={() => { if (activeNote) handleSaveAndClose(activeNote) }} />
    </div>
  )
}
