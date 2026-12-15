import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Shield } from 'lucide-react'

// Intro: emerald glow + logo + "Team Workspace". ~1.6 s, tap or press any key to skip.
export default function Splash({ onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1600)
    const skip = () => onDone()
    window.addEventListener('keydown', skip)
    return () => { clearTimeout(t); window.removeEventListener('keydown', skip) }
  }, [onDone])

  return (
    <motion.div
      className="splash-glow fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center"
      onClick={onDone}
      initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
      role="button" aria-label="Skip intro"
    >
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.7, ease: 'easeOut' }}
        className="glass-pill grid h-16 w-16 place-items-center rounded-2xl">
        <Shield size={30} className="text-white" aria-hidden />
      </motion.div>
      <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
        className="mt-5 text-lg font-medium tracking-wide text-white">Team Workspace</motion.p>
      <p className="mt-2 text-xs text-white/40">tap to skip</p>
    </motion.div>
  )
}
