import { motion } from 'framer-motion'
import { Pin, Trash2, Bell, BellOff } from 'lucide-react'
import type { Note } from '../lib/store'
import { NOTE_COLORS } from '../lib/store'
import { soundTap, soundDelete } from '../lib/sounds'

interface Props {
  note: Note
  onClick: () => void
  onDelete: (id: string) => void
  onPin: (id: string) => void
  index: number
}

export function NoteCard({ note, onClick, onDelete, onPin, index }: Props) {
  const colors = NOTE_COLORS[note.color]
  const hasReminder = !!note.reminder
  const reminderPast = hasReminder && new Date(note.reminder!) < new Date()

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: -10 }}
      transition={{ duration: 0.35, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, boxShadow: `0 20px 60px ${colors.glow}` }}
      onClick={onClick}
      className="rounded-2xl p-4 cursor-pointer relative group"
      style={{
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        backdropFilter: 'blur(12px)',
        minHeight: 140,
      }}
    >
      {/* Glow on hover */}
      <motion.div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        style={{ background: `radial-gradient(circle at 50% 0%, ${colors.glow}, transparent 70%)` }}
      />

      {/* Header */}
      <div className="flex items-start justify-between mb-2 relative z-10">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 3, repeat: Infinity, delay: index * 0.3 }}
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ background: colors.dot, boxShadow: `0 0 6px ${colors.dot}` }}
          />
          <h3 className="font-semibold text-sm text-white truncate">
            {note.title || 'Sin título'}
          </h3>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={e => { e.stopPropagation(); soundTap(); onPin(note.id) }}
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ background: note.pinned ? colors.border : 'rgba(255,255,255,0.05)' }}
          >
            <Pin size={11} style={{ color: note.pinned ? colors.dot : '#6b7280' }} />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={e => { e.stopPropagation(); soundDelete(); onDelete(note.id) }}
            className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(239,68,68,0.1)' }}
          >
            <Trash2 size={11} style={{ color: '#ef4444' }} />
          </motion.button>
        </div>
      </div>

      {/* Content preview */}
      <p
        className="text-xs leading-relaxed relative z-10"
        style={{ color: 'rgba(255,255,255,0.5)', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
      >
        {note.content || 'Nota vacía...'}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 relative z-10">
        <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.25)' }}>
          {new Date(note.updatedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
        </span>
        {hasReminder && (
          <div className="flex items-center gap-1">
            {reminderPast
              ? <BellOff size={10} style={{ color: '#6b7280' }} />
              : <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }}>
                  <Bell size={10} style={{ color: colors.dot }} />
                </motion.div>
            }
            <span className="text-[10px]" style={{ color: reminderPast ? '#6b7280' : colors.dot }}>
              {new Date(note.reminder!).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        )}
      </div>

      {/* Pin indicator */}
      {note.pinned && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-2 right-2"
          style={{ color: colors.dot }}
        >
          <Pin size={10} fill="currentColor" />
        </motion.div>
      )}
    </motion.div>
  )
}
