import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Bell, Pin } from 'lucide-react'
import type { Note, NoteColor } from '../lib/store'
import { NOTE_COLORS } from '../lib/store'
import { soundSave, soundTap } from '../lib/sounds'

interface Props {
  note: Note | null
  onSave: (note: Note) => void
  onClose: () => void
}

const COLORS: NoteColor[] = ['purple', 'teal', 'pink', 'amber', 'blue']

export function NoteModal({ note, onSave, onClose }: Props) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [color, setColor] = useState<NoteColor>('purple')
  const [showReminder, setShowReminder] = useState(false)
  const [reminder, setReminder] = useState('')
  const contentRef = useRef<HTMLTextAreaElement>(null)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (note) {
      setTitle(note.title)
      setContent(note.content)
      setColor(note.color)
      setReminder(note.reminder ? note.reminder.slice(0, 16) : '')
      setShowReminder(!!note.reminder)
      setTimeout(() => contentRef.current?.focus(), 100)
    }
  }, [note])

  // Auto-save while typing
  const triggerSave = (updates: Partial<{ title: string; content: string; color: NoteColor; reminder: string }>) => {
    if (!note) return
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      soundSave()
      onSave({
        ...note,
        title: updates.title ?? title,
        content: updates.content ?? content,
        color: updates.color ?? color,
        reminder: (updates.reminder ?? reminder) ? new Date(updates.reminder ?? reminder).toISOString() : null,
        updatedAt: new Date().toISOString(),
      })
    }, 800)
  }

  const handleClose = () => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    if (!note) return
    soundSave()
    onSave({
      ...note, title, content, color,
      reminder: reminder ? new Date(reminder).toISOString() : null,
      updatedAt: new Date().toISOString(),
    })
    onClose()
  }

  const c = NOTE_COLORS[color]

  return (
    <AnimatePresence>
      {note && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'rgba(0,0,0,0.65)' }}
          />

          {/* Note card — feels like a real note */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'fixed', zIndex: 50,
              top: '50%', left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 'calc(100% - 40px)', maxWidth: 420,
              background: '#0d0f1a',
              border: `1px solid ${c.border}`,
              borderRadius: 20,
              boxShadow: `0 30px 70px rgba(0,0,0,0.7), 0 0 50px ${c.glow}`,
              overflow: 'hidden',
            }}
          >
            {/* Color top strip */}
            <div style={{ height: 3, background: `linear-gradient(90deg, ${c.dot}, transparent)` }} />

            {/* Toolbar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px 0' }}>
              {/* Color dots */}
              <div style={{ display: 'flex', gap: 6 }}>
                {COLORS.map(cl => (
                  <motion.button
                    key={cl}
                    whileTap={{ scale: 0.8 }}
                    onClick={() => { soundTap(); setColor(cl); triggerSave({ color: cl }) }}
                    style={{
                      width: 12, height: 12, borderRadius: '50%',
                      background: NOTE_COLORS[cl].dot, cursor: 'pointer', border: 'none',
                      boxShadow: color === cl ? `0 0 8px ${NOTE_COLORS[cl].dot}` : 'none',
                      outline: color === cl ? `2px solid white` : '2px solid transparent',
                      outlineOffset: 2,
                    }}
                  />
                ))}
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {/* Reminder toggle */}
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={() => { soundTap(); setShowReminder(v => !v) }}
                  style={{
                    background: showReminder ? c.bg : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${showReminder ? c.border : 'rgba(255,255,255,0.07)'}`,
                    borderRadius: 8, padding: '4px 8px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 4,
                    color: showReminder ? c.dot : '#4b5563', fontSize: 11,
                  }}
                >
                  <Bell size={11} />
                  {showReminder ? 'Recordatorio' : 'Añadir'}
                </motion.button>

                {/* Close */}
                <motion.button
                  whileHover={{ rotate: 90 }}
                  whileTap={{ scale: 0.85 }}
                  onClick={handleClose}
                  style={{
                    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 8, width: 26, height: 26, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <X size={13} color="#6b7280" />
                </motion.button>
              </div>
            </div>

            {/* Note body */}
            <div style={{ padding: '14px 20px 20px' }}>
              {/* Title — very subtle, optional */}
              <input
                value={title}
                onChange={e => { setTitle(e.target.value); triggerSave({ title: e.target.value }) }}
                placeholder="Título (opcional)..."
                style={{
                  width: '100%', background: 'transparent', border: 'none',
                  color: 'rgba(255,255,255,0.9)', fontWeight: 700, fontSize: 17,
                  marginBottom: 10, fontFamily: 'inherit',
                }}
              />

              {/* Main content — just write */}
              <textarea
                ref={contentRef}
                value={content}
                onChange={e => { setContent(e.target.value); triggerSave({ content: e.target.value }) }}
                placeholder="Escribe lo que sea..."
                rows={8}
                style={{
                  width: '100%', background: 'transparent', border: 'none',
                  color: 'rgba(255,255,255,0.65)', fontSize: 14,
                  lineHeight: 1.7, resize: 'none', fontFamily: 'inherit',
                  borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 12,
                }}
              />

              {/* Reminder picker — only when toggled */}
              <AnimatePresence>
                {showReminder && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 8, marginTop: 12,
                      padding: '8px 12px', borderRadius: 10,
                      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                    }}>
                      <Bell size={12} color={c.dot} />
                      <input
                        type="datetime-local"
                        aria-label="Fecha y hora del recordatorio"
                        value={reminder}
                        onChange={e => { setReminder(e.target.value); triggerSave({ reminder: e.target.value }) }}
                        style={{
                          background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.6)',
                          fontSize: 12, fontFamily: 'inherit', colorScheme: 'dark', flex: 1,
                        }}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Auto-save indicator */}
            <div style={{ padding: '0 20px 14px', display: 'flex', alignItems: 'center', gap: 6 }}>
              <motion.div
                animate={{ opacity: [0.3, 0.8, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{ width: 5, height: 5, borderRadius: '50%', background: c.dot }}
              />
              <span style={{ fontSize: 10, color: '#374151' }}>Guardado automático</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
