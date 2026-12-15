import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ShieldAlert, AlertTriangle, Info, Globe, HardDrive, Cpu, RefreshCw, Lock } from 'lucide-react'
import Splash from './components/Splash.jsx'
import { StatCard } from './components/ui.jsx'
import { Decisions, Incidents, Services, Monitoring, Sites, Agents, Alerts, Tasks, Reports } from './components/Sections.jsx'
import { useDashboardState } from './useState.js'
import { summarize, timeAgo } from './derive.js'

const fade = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } } }

export default function App() {
  const [splash, setSplash] = useState(true)
  const { state, error, loading, reload } = useDashboardState()
  const s = summarize(state)
  const siteTone = s.sitesUp == null ? 'neutral' : s.sitesUp === s.sitesTotal ? 'good' : 'bad'
  const diskTone = s.disk == null ? 'neutral' : s.disk >= 90 ? 'bad' : s.disk >= 80 ? 'warn' : 'good'
  const loadTone = s.load == null || !s.cpus ? 'neutral' : s.load > s.cpus ? 'bad' : s.load > s.cpus * 0.7 ? 'warn' : 'good'

  return (
    <>
      <div className="aurora" aria-hidden />
      <AnimatePresence>{splash && <Splash onDone={() => setSplash(false)} />}</AnimatePresence>

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-5 sm:px-6 lg:px-8">
        <header className="glass-pill sticky top-3 z-20 mb-6 flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold sm:text-lg">Cavil <span className="text-accent">CyberShield</span></h1>
            <p className="flex items-center gap-1.5 text-xs text-white/55"><Lock size={12} aria-hidden />Private · read-only · {state ? `updated ${timeAgo(state.generated_at)}` : 'waiting for data'}</p>
          </div>
          <button onClick={reload} aria-label="Refresh now" className="glass-pill grid h-11 w-11 shrink-0 place-items-center rounded-xl active:scale-95">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} aria-hidden />
          </button>
        </header>

        {error && <p role="alert" className="mb-4 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">Could not load data ({error}). Showing the last good copy if there is one.</p>}
        {!state && !error && <p className="py-20 text-center text-white/50">Loading…</p>}

        {state && (
          <motion.div initial="hidden" animate="show" transition={{ staggerChildren: 0.06 }} className="space-y-8">
            <motion.div variants={fade} className="grid grid-cols-2 gap-3 lg:grid-cols-6">
              <StatCard icon={ShieldAlert} label="Open P0 / P1" value={s.p01} tone={s.p01 ? 'bad' : 'good'} note={s.p01 ? 'needs attention' : 'none open'} />
              <StatCard icon={AlertTriangle} label="Open P2" value={s.p2} tone={s.p2 ? 'warn' : 'good'} note={s.p2 ? 'to review' : 'none open'} />
              <StatCard icon={Info} label="Open P3" value={s.p3} tone="neutral" note="low priority" />
              <StatCard icon={Globe} label="Sites responding" value={s.sitesUp == null ? null : `${s.sitesUp}/${s.sitesTotal}`} tone={siteTone} note={s.sitesUp == null ? 'not scanned' : s.downVsBaseline.length ? `${s.downVsBaseline.length} down vs baseline` : 'matches baseline'} trend={s.downVsBaseline.length ? 'down' : s.sitesUp != null ? 'up' : undefined} />
              <StatCard icon={HardDrive} label="Disk used" value={s.disk} unit="%" tone={diskTone} note={s.disk == null ? 'not scanned' : s.disk >= 80 ? 'getting full' : 'healthy range'} />
              <StatCard icon={Cpu} label="Server load" value={s.load} tone={loadTone} note={s.cpus ? `${s.cpus} CPUs` : 'not scanned'} />
            </motion.div>

            <motion.div variants={fade}><Decisions items={s.needsDecision} /></motion.div>
            <motion.div variants={fade}><Incidents items={s.open} /></motion.div>

            <motion.div variants={fade} className="grid gap-6 lg:grid-cols-3">
              <Services services={state.services} />
              <Monitoring heartbeat={state.heartbeat} />
              <Sites uptime={state.uptime} down={s.downVsBaseline} total={s.sitesTotal} up={s.sitesUp} />
            </motion.div>

            <motion.div variants={fade}><Agents agents={state.agents} /></motion.div>
            <motion.div variants={fade} className="grid gap-6 lg:grid-cols-2">
              <Alerts alerts={state.alerts} />
              <Tasks tasks={state.tasks} />
            </motion.div>
            <motion.div variants={fade}><Reports reports={state.reports} /></motion.div>
          </motion.div>
        )}
        <footer className="mt-10 text-center text-xs text-white/35">Read-only view of local registers. Data that was not collected is shown as “not scanned” or “n/a”; nothing here is a security guarantee.</footer>
      </main>
    </>
  )
}
