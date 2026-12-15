import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ShieldAlert, AlertTriangle, Info, Globe, HardDrive, Cpu, RefreshCw, Lock, LayoutDashboard, Bot, FileText, Siren } from 'lucide-react'
import Splash from './components/Splash.jsx'
import { StatCard } from './components/ui.jsx'
import { Decisions, Incidents, Services, Monitoring, Sites, Agents, Alerts, Tasks, Reports } from './components/Sections.jsx'
import { useDashboardState } from './useState.js'
import { summarize, timeAgo } from './derive.js'

const fade = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } } }

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'incidents', label: 'Incidents', icon: Siren },
  { id: 'agents', label: 'Agents', icon: Bot },
  { id: 'reports', label: 'Reports', icon: FileText },
]
const fromHash = () => (NAV.find((n) => n.id === window.location.hash.slice(1)) ?? NAV[0]).id

function Nav({ view, go, className, vertical }) {
  return (
    <nav aria-label="Sections" className={className}>
      {NAV.map(({ id, label, icon: Icon }) => {
        const on = view === id
        return (
          <button key={id} onClick={() => go(id)} aria-current={on ? 'page' : undefined}
            className={`flex items-center gap-2 rounded-xl text-sm font-medium transition-colors ${vertical ? 'w-full px-3 py-3' : 'flex-1 flex-col gap-1 py-2 text-[11px]'} ${on ? 'glass-pill text-white' : 'text-white/55 hover:text-white'}`}>
            <Icon size={vertical ? 18 : 20} className={on ? 'text-emerald-300' : ''} aria-hidden />{label}
          </button>
        )
      })}
    </nav>
  )
}

export default function App() {
  const [splash, setSplash] = useState(true)
  const [view, setView] = useState(fromHash)
  useEffect(() => {
    const on = () => setView(fromHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const go = (id) => { window.location.hash = id; window.scrollTo({ top: 0 }) }
  const { state, error, loading, reload } = useDashboardState()
  const s = summarize(state)
  const siteTone = s.sitesUp == null ? 'neutral' : s.sitesUp === s.sitesTotal ? 'good' : 'bad'
  const diskTone = s.disk == null ? 'neutral' : s.disk >= 90 ? 'bad' : s.disk >= 80 ? 'warn' : 'good'
  const loadTone = s.load == null || !s.cpus ? 'neutral' : s.load > s.cpus ? 'bad' : s.load > s.cpus * 0.7 ? 'warn' : 'good'

  return (
    <>
      <div className="aurora" aria-hidden />
      <AnimatePresence>{splash && <Splash onDone={() => setSplash(false)} />}</AnimatePresence>

      <aside className="glass-card fixed bottom-0 left-0 top-0 z-30 hidden w-56 flex-col gap-1 rounded-none border-y-0 border-l-0 p-4 lg:flex">
        <p className="mb-4 px-2 pt-2 text-base font-bold">Cavil <span className="text-accent">CyberShield</span></p>
        <Nav view={view} go={go} vertical className="flex flex-col gap-1" />
      </aside>
      <Nav view={view} go={go} className="glass-card bg-[#04110c]/75 fixed inset-x-3 bottom-3 z-30 flex gap-1 rounded-2xl p-1.5 pb-[max(.375rem,env(safe-area-inset-bottom))] lg:hidden" />

      <main className="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 lg:pb-16 lg:pl-64 lg:pr-8">
        <header className="glass-pill sticky top-3 z-20 mb-6 flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold sm:text-lg"><span className="lg:hidden">Cavil <span className="text-accent">CyberShield</span></span><span className="hidden lg:inline">{NAV.find((n) => n.id === view).label}</span></h1>
            <p className="flex items-center gap-1.5 text-xs text-white/55"><Lock size={12} aria-hidden />Private · read-only · {state ? `updated ${timeAgo(state.generated_at)}` : 'waiting for data'}</p>
          </div>
          <button onClick={reload} aria-label="Refresh now" className="glass-pill grid h-11 w-11 shrink-0 place-items-center rounded-xl active:scale-95">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} aria-hidden />
          </button>
        </header>

        {error && <p role="alert" className="mb-4 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">Could not load data ({error}). Showing the last good copy if there is one.</p>}
        {!state && !error && <p className="py-20 text-center text-white/50">Loading…</p>}

        {state && (
          <motion.div key={view} initial="hidden" animate="show" transition={{ staggerChildren: 0.06 }} className="space-y-8">
            {view === 'overview' && (<>
              <motion.div variants={fade} className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
                <StatCard icon={ShieldAlert} label="Open P0 / P1" value={s.p01} tone={s.p01 ? 'bad' : 'good'} note={s.p01 ? 'needs attention' : 'none open'} />
                <StatCard icon={AlertTriangle} label="Open P2" value={s.p2} tone={s.p2 ? 'warn' : 'good'} note={s.p2 ? 'to review' : 'none open'} />
                <StatCard icon={Info} label="Open P3" value={s.p3} tone="neutral" note="low priority" />
                <StatCard icon={Globe} label="Sites responding" value={s.sitesUp == null ? null : `${s.sitesUp}/${s.sitesTotal}`} tone={siteTone} note={s.sitesUp == null ? 'not scanned' : s.downVsBaseline.length ? `${s.downVsBaseline.length} down vs baseline` : 'matches baseline'} trend={s.downVsBaseline.length ? 'down' : s.sitesUp != null ? 'up' : undefined} />
                <StatCard icon={HardDrive} label="Disk used" value={s.disk} unit="%" tone={diskTone} note={s.disk == null ? 'not scanned' : s.disk >= 80 ? 'getting full' : 'healthy range'} />
                <StatCard icon={Cpu} label="Server load" value={s.load} tone={loadTone} note={s.cpus ? `${s.cpus} CPUs` : 'not scanned'} />
              </motion.div>
              <motion.div variants={fade}><Decisions items={s.needsDecision} /></motion.div>
              <motion.div variants={fade} className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
                <Services services={state.services} />
                <Monitoring heartbeat={state.heartbeat} />
                <Sites uptime={state.uptime} down={s.downVsBaseline} total={s.sitesTotal} up={s.sitesUp} />
              </motion.div>
            </>)}
            {view === 'incidents' && (<>
              <motion.div variants={fade}><Decisions items={s.needsDecision} /></motion.div>
              <motion.div variants={fade}><Incidents items={s.open} /></motion.div>
              <motion.div variants={fade}><Alerts alerts={state.alerts} /></motion.div>
            </>)}
            {view === 'agents' && (<>
              <motion.div variants={fade}><Agents agents={state.agents} /></motion.div>
              <motion.div variants={fade}><Tasks tasks={state.tasks} /></motion.div>
            </>)}
            {view === 'reports' && <motion.div variants={fade}><Reports reports={state.reports} /></motion.div>}
          </motion.div>
        )}
        <footer className="mt-10 text-center text-xs text-white/35">Read-only view of local registers. Data that was not collected is shown as “not scanned” or “n/a”; nothing here is a security guarantee.</footer>
      </main>
    </>
  )
}
