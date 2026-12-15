import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'

export function Card({ className = '', children, hover = false, ...rest }) {
  const reduce = useReducedMotion()
  const Tag = hover ? motion.div : 'div'
  const extra = hover && !reduce ? { whileHover: { y: -5 }, transition: { type: 'spring', stiffness: 300, damping: 22 } } : {}
  return <Tag className={`glass-card rounded-2xl ${className}`} {...extra} {...rest}>{children}</Tag>
}

export function SectionTitle({ icon: Icon, children, aside }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white/70">
        {Icon && <Icon size={16} className="text-emerald-400" aria-hidden />}{children}
      </h2>
      {aside && <span className="text-xs text-white/50">{aside}</span>}
    </div>
  )
}

const SEV = {
  P0: 'bg-red-500/20 text-red-300 border-red-400/40',
  P1: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
  P2: 'bg-amber-400/20 text-amber-200 border-amber-300/40',
  P3: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
}
export function SevBadge({ sev }) {
  const s = String(sev ?? '?')
  return <span className={`inline-flex min-w-9 justify-center rounded-full border px-2 py-0.5 text-xs font-bold ${SEV[s] ?? 'bg-white/10 text-white/70 border-white/20'}`}>{s}</span>
}

export function Dot({ ok, warn }) {
  const c = ok ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,.9)]' : warn ? 'bg-amber-400' : 'bg-red-400 shadow-[0_0_8px_rgba(248,113,113,.8)]'
  return <span className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${c}`} aria-hidden />
}

// tone: 'good' | 'warn' | 'bad' | 'neutral'. `delta` is optional real comparison text only.
const TONE = { good: 'text-emerald-400', warn: 'text-amber-300', bad: 'text-red-400', neutral: 'text-white/60' }
export function StatCard({ icon: Icon, label, value, unit, note, tone = 'neutral', trend }) {
  const Trend = trend === 'down' ? ArrowDownRight : trend === 'up' ? ArrowUpRight : null
  return (
    <Card hover className="p-5 sm:p-6">
      <div className="flex items-start justify-between">
        <p className="text-sm text-white/60">{label}</p>
        <span className="glass-pill grid h-9 w-9 place-items-center rounded-xl"><Icon size={18} className="text-emerald-300" aria-hidden /></span>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
        {value ?? <span className="text-white/40">n/a</span>}
        {value != null && unit && <span className="ml-1 text-base font-medium text-white/50">{unit}</span>}
      </p>
      <p className={`mt-2 flex items-center gap-1 text-xs ${TONE[tone]}`}>{Trend && <Trend size={14} aria-hidden />}{note}</p>
    </Card>
  )
}

export function Empty({ children }) {
  return <p className="px-1 py-4 text-sm text-white/50">{children}</p>
}
