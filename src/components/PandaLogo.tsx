export function PandaLogo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Ears */}
      <circle cx="8" cy="10" r="7" fill="#1a1a2e" stroke="rgba(139,92,246,0.5)" strokeWidth="1.5"/>
      <circle cx="32" cy="10" r="7" fill="#1a1a2e" stroke="rgba(139,92,246,0.5)" strokeWidth="1.5"/>
      <circle cx="8" cy="10" r="4" fill="rgba(139,92,246,0.3)"/>
      <circle cx="32" cy="10" r="4" fill="rgba(139,92,246,0.3)"/>
      {/* Face */}
      <circle cx="20" cy="22" r="16" fill="#0f1120" stroke="rgba(139,92,246,0.4)" strokeWidth="1.5"/>
      {/* Eye patches */}
      <ellipse cx="13.5" cy="20" rx="5.5" ry="5" fill="rgba(20,184,166,0.15)" stroke="rgba(20,184,166,0.3)" strokeWidth="1"/>
      <ellipse cx="26.5" cy="20" rx="5.5" ry="5" fill="rgba(20,184,166,0.15)" stroke="rgba(20,184,166,0.3)" strokeWidth="1"/>
      {/* Eyes */}
      <circle cx="13.5" cy="20" r="2.5" fill="white"/>
      <circle cx="26.5" cy="20" r="2.5" fill="white"/>
      <circle cx="14.2" cy="19.5" r="1.2" fill="#0a0d18"/>
      <circle cx="27.2" cy="19.5" r="1.2" fill="#0a0d18"/>
      {/* Eye shine */}
      <circle cx="14.8" cy="19" r="0.5" fill="rgba(139,92,246,0.8)"/>
      <circle cx="27.8" cy="19" r="0.5" fill="rgba(139,92,246,0.8)"/>
      {/* Nose */}
      <ellipse cx="20" cy="26" rx="2.5" ry="1.5" fill="rgba(236,72,153,0.6)"/>
      {/* Cheeks */}
      <circle cx="10" cy="27" r="3" fill="rgba(236,72,153,0.08)"/>
      <circle cx="30" cy="27" r="3" fill="rgba(236,72,153,0.08)"/>
      {/* Glow */}
      <circle cx="20" cy="22" r="16" fill="none" stroke="rgba(139,92,246,0.15)" strokeWidth="3"/>
    </svg>
  )
}
