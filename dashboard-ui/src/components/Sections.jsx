import { AlertTriangle, Bot, Bell, FileText, ListChecks, Radio, Server, Siren, Globe } from 'lucide-react'
import { Card, SectionTitle, SevBadge, Dot, Empty } from './ui.jsx'
import { timeAgo, isOk } from '../derive.js'

const str = (v) => (v == null ? '' : String(v)) // always text, never HTML

export function Decisions({ items }) {
  return (
    <section aria-labelledby="dec">
      <SectionTitle icon={Siren} aside={`${items.length} waiting`}><span id="dec">Needs your decision</span></SectionTitle>
      <Card className="border-orange-400/30 p-2 sm:p-3">
        {items.length === 0 ? <Empty>Nothing is waiting on you.</Empty> : (
          <ul className="divide-y divide-white/10">
            {items.map((i) => (
              <li key={str(i.id)} className="flex items-start gap-3 p-3">
                <SevBadge sev={i.severity} />
                <div className="min-w-0">
                  <p className="break-words text-sm font-medium text-white">{str(i.description)}</p>
                  <p className="mt-0.5 break-words text-xs text-white/50">{str(i.id)} · {str(i.asset)} · {str(i.status)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  )
}

export function Incidents({ items }) {
  const order = { P0: 0, P1: 1, P2: 2, P3: 3 }
  const rows = [...items].sort((a, b) => (order[a.severity] ?? 9) - (order[b.severity] ?? 9))
  return (
    <section aria-labelledby="inc">
      <SectionTitle icon={AlertTriangle} aside={`${rows.length} open`}><span id="inc">Open incidents</span></SectionTitle>
      <Card className="overflow-hidden">
        {rows.length === 0 ? <Empty>No open incidents in the register.</Empty> : (
          <>
          <ul className="divide-y divide-white/10 sm:hidden">
            {rows.map((i) => (
              <li key={str(i.id)} className="p-4">
                <div className="flex items-center justify-between gap-2"><SevBadge sev={i.severity} /><span className="text-xs text-white/40">{str(i.id)}</span></div>
                <p className="mt-2 break-words text-sm text-white">{str(i.description)}</p>
                <p className="mt-1 break-words text-xs text-white/55">{str(i.asset)} · {str(i.status)}</p>
                <p className="mt-0.5 text-xs text-white/45">{str(i.assigned_agent) || 'unassigned'} · verified: {i.verified === true ? 'yes' : i.verified === false ? 'not yet' : 'n/a'}</p>
              </li>
            ))}
          </ul>
          <div className="scroll-thin hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-white/50">
                <tr>{['Sev', 'Incident', 'Asset', 'Status', 'Agent', 'Verified'].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {rows.map((i) => (
                  <tr key={str(i.id)} className="align-top">
                    <td className="px-4 py-3"><SevBadge sev={i.severity} /></td>
                    <td className="px-4 py-3"><p className="break-words text-white">{str(i.description)}</p><p className="text-xs text-white/40">{str(i.id)}</p></td>
                    <td className="px-4 py-3 break-words text-white/70">{str(i.asset)}</td>
                    <td className="px-4 py-3 break-words text-white/70">{str(i.status)}</td>
                    <td className="px-4 py-3 text-white/70">{str(i.assigned_agent) || '-'}</td>
                    <td className="px-4 py-3 text-white/70">{i.verified === true ? 'yes' : i.verified === false ? 'not yet' : 'n/a'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </Card>
    </section>
  )
}

export function Services({ services }) {
  const entries = services ? Object.entries(services) : null
  return (
    <section aria-labelledby="svc">
      <SectionTitle icon={Server}><span id="svc">Services</span></SectionTitle>
      <Card className="p-4">
        {!entries ? <Empty>Service status not collected.</Empty> : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {entries.map(([name, st]) => (
              <li key={name} className="flex items-center gap-2 text-sm">
                <Dot ok={st === 'active'} /><span className="truncate text-white/80">{name}</span>
                {st !== 'active' && <span className="text-xs text-red-300">{str(st)}</span>}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  )
}

export function Monitoring({ heartbeat }) {
  const entries = heartbeat ? Object.entries(heartbeat) : null
  return (
    <section aria-labelledby="mon">
      <SectionTitle icon={Radio}><span id="mon">Monitoring jobs</span></SectionTitle>
      <Card className="p-2">
        {!entries ? <Empty>No heartbeat file found.</Empty> : (
          <ul className="divide-y divide-white/10">
            {entries.map(([job, ts]) => {
              const age = Date.now() / 1000 - Number(ts)
              return (
                <li key={job} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
                  <span className="flex min-w-0 items-center gap-2"><Dot ok={age < 7200} warn={age < 90000} /><span className="truncate text-white/80">{job}</span></span>
                  <span className="shrink-0 text-xs text-white/50">{timeAgo(ts)}</span>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </section>
  )
}

export function Sites({ uptime, down, total, up }) {
  return (
    <section aria-labelledby="sites">
      <SectionTitle icon={Globe} aside={up == null ? 'not scanned' : `${up}/${total} responding`}><span id="sites">Sites vs baseline</span></SectionTitle>
      <Card className="p-4">
        {!uptime?.current ? <Empty>Uptime data not collected.</Empty> : down.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-emerald-300"><Dot ok />No site is down compared with its baseline.</p>
        ) : (
          <ul className="space-y-2">
            {down.map((d) => (
              <li key={d.site} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2"><Dot ok={false} /><span className="truncate text-white/80">{str(d.site)}</span></span>
                <span className="shrink-0 rounded-md bg-red-500/15 px-2 py-0.5 text-xs text-red-300">{Number(d.code) ? `HTTP ${Number(d.code)}` : 'no response'}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  )
}

export function Agents({ agents }) {
  return (
    <section aria-labelledby="ag">
      <SectionTitle icon={Bot}><span id="ag">Agents</span></SectionTitle>
      {!agents?.length ? <Card className="p-4"><Empty>Agent registry not found.</Empty></Card> : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {agents.map((a) => (
            <Card hover key={str(a.name)} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-white">{str(a.name)}</p>
                <span className="flex shrink-0 items-center gap-1.5 text-xs text-white/60"><Dot ok={a.status === 'active'} warn={a.status === 'idle'} />{str(a.status)}</span>
              </div>
              <ul className="mt-3 space-y-1 text-xs text-white/55">
                {(a.scheduled_tasks ?? []).length ? a.scheduled_tasks.map((t, k) => <li key={k} className="break-words">· {str(t)}</li>) : <li>No scheduled jobs</li>}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </section>
  )
}

export function Alerts({ alerts }) {
  return (
    <section aria-labelledby="al">
      <SectionTitle icon={Bell}><span id="al">Latest alerts</span></SectionTitle>
      <Card className="p-2">
        {!alerts?.length ? <Empty>No alerts logged.</Empty> : (
          <ul className="divide-y divide-white/10">
            {alerts.slice(0, 12).map((a, k) => (
              <li key={k} className="flex items-start gap-3 px-3 py-3">
                <SevBadge sev={a.severity} />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm text-white/90">{str(a.text)}</p>
                  <p className="mt-0.5 break-words text-xs text-white/45">{str(a.job)} · {str(a.asset)} · {timeAgo(a.ts)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  )
}

const TASK_TONE = { running: 'text-amber-300', done: 'text-emerald-300', todo: 'text-white/50' }
export function Tasks({ tasks }) {
  return (
    <section aria-labelledby="tk">
      <SectionTitle icon={ListChecks}><span id="tk">Recent agent tasks</span></SectionTitle>
      <Card className="p-2">
        {!tasks?.length ? <Empty>No tasks on the board.</Empty> : (
          <ul className="divide-y divide-white/10">
            {tasks.slice(0, 10).map((t) => (
              <li key={str(t.id)} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
                <div className="min-w-0"><p className="truncate text-white/85">{str(t.title)}</p><p className="truncate text-xs text-white/45">{str(t.assignee) || 'unassigned'}</p></div>
                <span className={`shrink-0 text-xs ${TASK_TONE[t.status] ?? 'text-white/60'}`}>{str(t.status)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  )
}

export function Reports({ reports }) {
  const groups = ['daily', 'weekly', 'monthly']
  return (
    <section aria-labelledby="rp">
      <SectionTitle icon={FileText}><span id="rp">Reports</span></SectionTitle>
      <Card className="grid gap-4 p-4 sm:grid-cols-3">
        {groups.map((g) => (
          <div key={g}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/50">{g}</p>
            <ul className="space-y-1 text-sm text-white/75">
              {(reports?.[g] ?? []).slice(0, 5).map((f) => <li key={f} className="truncate font-mono text-xs">{str(f)}</li>)}
              {!(reports?.[g] ?? []).length && <li className="text-xs text-white/40">none yet</li>}
            </ul>
          </div>
        ))}
      </Card>
    </section>
  )
}

export { isOk }
