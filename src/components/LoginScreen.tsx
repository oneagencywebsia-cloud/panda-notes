import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { PandaLogo } from './PandaLogo'
import { AuraBackground } from './AuraBackground'
import { soundCreate } from '../lib/sounds'

export function LoginScreen() {
  const handleGoogle = async () => {
    soundCreate()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <AuraBackground />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32, padding: 20 }}
      >
        {/* Logo */}
        <motion.div
          animate={{ filter: ['drop-shadow(0 0 10px rgba(139,92,246,0.4))', 'drop-shadow(0 0 24px rgba(139,92,246,0.7))', 'drop-shadow(0 0 10px rgba(139,92,246,0.4))'] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <PandaLogo size={80} />
        </motion.div>

        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontWeight: 900, fontSize: 32, color: '#fff', letterSpacing: '-1px', marginBottom: 8 }}>PANDA</h1>
          <p style={{ color: '#4b5563', fontSize: 14, letterSpacing: '0.15em' }}>TUS IDEAS, EN CALMA</p>
        </div>

        {/* Google button */}
        <motion.button
          whileHover={{ scale: 1.04, boxShadow: '0 0 30px rgba(139,92,246,0.3)' }}
          whileTap={{ scale: 0.97 }}
          onClick={handleGoogle}
          style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '14px 28px', borderRadius: 16, cursor: 'pointer',
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            color: '#fff', fontWeight: 600, fontSize: 15, fontFamily: 'inherit',
            backdropFilter: 'blur(12px)',
          }}
        >
          {/* Google icon */}
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Entrar con Google
        </motion.button>

        <p style={{ color: '#1f2937', fontSize: 11 }}>Tus notas sincronizadas en todos tus dispositivos</p>
      </motion.div>
    </div>
  )
}
