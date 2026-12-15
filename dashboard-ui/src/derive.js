// Pure helpers. Every string here is untrusted and is only ever rendered as React text.
export const isOk = (code) => Number(code) >= 200 && Number(code) < 400

export function timeAgo(epoch, nowSec = Date.now() / 1000) {
  const n = Number(epoch)
  if (!Number.isFinite(n) || n <= 0) return 'never'
  const s = Math.max(0, Math.round(nowSec - n))
  if (s < 60) return `${s}s ago`
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}

export const isOpen = (i) => !/^(resolved|closed|done|fixed)/i.test(String(i?.status ?? ''))
export const needsOwner = (i) => isOpen(i) && /owner|confirm/i.test(String(i?.status ?? ''))

export function summarize(state) {
  const incidents = Array.isArray(state?.incidents) ? state.incidents : []
  const open = incidents.filter(isOpen)
  const count = (...sev) => open.filter((i) => sev.includes(i.severity)).length
  const cur = state?.uptime?.current
  const base = state?.uptime?.baseline ?? {}
  const sites = cur ? Object.entries(cur) : null
  const up = sites ? sites.filter(([, c]) => isOk(c)).length : null
  const downVsBaseline = sites ? sites.filter(([s, c]) => !isOk(c) && isOk(base[s])).map(([s, c]) => ({ site: s, code: c })) : []
  const sys = state?.system ?? {}
  return {
    open, p01: count('P0', 'P1'), p2: count('P2'), p3: count('P3'),
    needsDecision: open.filter(needsOwner),
    sitesUp: up, sitesTotal: sites ? sites.length : null, downVsBaseline,
    disk: Number.isFinite(sys.disk_pct) ? sys.disk_pct : null,
    load: Number.isFinite(sys.load1) ? sys.load1 : null,
    cpus: Number.isFinite(sys.cpus) ? sys.cpus : null,
  }
}
