// DEV-ONLY sample data (never bundled in production: see useState.js).
// Shape = the /api/state contract documented in ../README.md.
const now = Math.floor(Date.now() / 1000)
const sites = Array.from({ length: 22 }, (_, i) => `site-${String(i + 1).padStart(2, '0')}.example`)

export const mockState = {
  generated_at: now,
  incidents: [
    { id: 'INC-0041', severity: 'P1', status: 'open - awaiting owner confirmation', asset: 'site-07.example', description: 'Outdated WordPress plugin with a known vulnerability', assigned_agent: 'Security Fix Engineer', verified: false },
    { id: 'INC-0040', severity: 'P2', status: 'open', asset: 'mail server', description: 'SPF record missing on one domain', assigned_agent: 'Server & Email Security', verified: true },
    { id: 'INC-0039', severity: 'P2', status: 'investigating', asset: 'site-12.example', description: 'Login endpoint without rate limiting', assigned_agent: 'Code Security Auditor', verified: false },
    { id: 'INC-0038', severity: 'P3', status: 'open', asset: 'site-03.example', description: 'Missing security headers', assigned_agent: 'Code Security Auditor', verified: true },
    { id: 'INC-0037', severity: 'P3', status: 'open - owner confirmation needed', asset: 'server', description: 'Unused SSH key found for review', assigned_agent: 'Security Chief', verified: true },
    { id: 'INC-0036', severity: 'P0', status: 'resolved', asset: 'site-02.example', description: 'Defacement (closed)', assigned_agent: 'Security Fix Engineer', verified: true },
  ],
  agents: [
    { name: 'Security Chief', status: 'active', scheduled_tasks: ['Daily summary 07:00', 'Weekly review Mon 08:00'] },
    { name: 'Server & Email Security', status: 'active', scheduled_tasks: ['Mail log review hourly', 'Port check 02:00'] },
    { name: 'Code Security Auditor', status: 'active', scheduled_tasks: ['Plugin audit Tue 03:00'] },
    { name: 'Security Fix Engineer', status: 'idle', scheduled_tasks: [] },
    { name: 'Cyber Intelligence & Research', status: 'active', scheduled_tasks: ['Threat feed 06:00'] },
  ],
  heartbeat: { 'uptime-monitor': now - 95, 'cert-watch': now - 3400, 'log-watch': now - 640, 'disk-watch': now - 86000 },
  uptime: {
    baseline: Object.fromEntries(sites.map((s) => [s, 200])),
    current: Object.fromEntries(sites.map((s, i) => [s, i === 8 ? 502 : i === 15 ? 0 : 200])),
  },
  services: { nginx: 'active', apache2: 'active', mariadb: 'active', postfix: 'active', dovecot: 'active', fail2ban: 'active', 'sw-cp-server': 'active', named: 'active', 'hermes-gateway': 'active', cron: 'inactive' },
  system: { disk_pct: 71, load1: 1.42, load5: 1.1, load15: 0.9, cpus: 4 },
  alerts: [
    { ts: now - 300, job: 'uptime-monitor', severity: 'P2', asset: 'site-09.example', text: 'HTTP 502 for 3 checks in a row' },
    { ts: now - 1900, job: 'log-watch', severity: 'P3', asset: 'server', text: '<script>alert("hostile text must stay plain text")</script> 41 failed SSH logins from one IP' },
    { ts: now - 7200, job: 'cert-watch', severity: 'P3', asset: 'site-04.example', text: 'Certificate expires in 12 days' },
  ],
  tasks: [
    { id: 't_18', title: 'Review plugin update for site-07', status: 'running', assignee: 'Security Fix Engineer' },
    { id: 't_17', title: 'Check SPF/DKIM on mail domains', status: 'done', assignee: 'Server & Email Security' },
    { id: 't_16', title: 'Weekly threat summary', status: 'todo', assignee: 'Cyber Intelligence & Research' },
  ],
  reports: {
    daily: ['2026-12-14.md', '2026-12-13.md', '2026-12-12.md'],
    weekly: ['2026-W49.md'],
    monthly: ['2026-11.md'],
  },
}
