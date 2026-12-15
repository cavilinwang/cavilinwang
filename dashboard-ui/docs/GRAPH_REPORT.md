# Graph Report - input  (2026-12-15)

## Corpus Check
- Corpus is ~4,248 words - fits in a single context window. You may not need a graph.

## Summary
- 84 nodes · 207 edges · 8 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- State collector (Python)
- App shell and navigation
- Reference web server
- Incident and alert panels
- Agents, services and sites panels
- Glass UI primitives
- Data derivation helpers
- App core and monitoring

## God Nodes (most connected - your core abstractions)
1. `App()` - 18 edges
2. `collect_state()` - 13 edges
3. `Card()` - 12 edges
4. `SectionTitle()` - 11 edges
5. `make_handler()` - 10 edges
6. `Empty()` - 10 edges
7. `Monitoring()` - 8 edges
8. `Alerts()` - 8 edges
9. `Decisions()` - 7 edges
10. `Incidents()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `make_handler()` --calls--> `collect_state()`  [EXTRACTED]
  server/serve.py → server/state_collector.py
- `_handle()` --calls--> `collect_state()`  [EXTRACTED]
  server/serve.py → server/state_collector.py
- `App()` --calls--> `Agents()`  [EXTRACTED]
  src/App.jsx → src/components/Sections.jsx
- `App()` --calls--> `Decisions()`  [EXTRACTED]
  src/App.jsx → src/components/Sections.jsx
- `App()` --calls--> `Incidents()`  [EXTRACTED]
  src/App.jsx → src/components/Sections.jsx

## Import Cycles
- None detected.

## Communities (8 total, 0 thin omitted)

### Community 0 - "State collector (Python)"
Cohesion: 0.23
Nodes (12): _agents(), _alerts(), _clip(), collect_state(), _incidents(), _json(), _listish(), _pick() (+4 more)

### Community 1 - "App shell and navigation"
Cohesion: 0.15
Nodes (9): fade, fromHash(), NAV, Nav(), Splash(), mockState, now, sites (+1 more)

### Community 2 - "Reference web server"
Cohesion: 0.16
Nodes (7): make_handler(), _authed(), _deny(), do_GET(), do_HEAD(), _handle(), _send()

### Community 3 - "Incident and alert panels"
Cohesion: 0.43
Nodes (6): Decisions(), Incidents(), Reports(), TASK_TONE, SectionTitle(), SevBadge()

### Community 4 - "Agents, services and sites panels"
Cohesion: 0.47
Nodes (6): Agents(), Services(), Sites(), Tasks(), Dot(), Empty()

### Community 5 - "Glass UI primitives"
Cohesion: 0.50
Nodes (4): Card(), SEV, StatCard(), TONE

### Community 6 - "Data derivation helpers"
Cohesion: 0.80
Nodes (4): isOk(), isOpen(), needsOwner(), summarize()

### Community 7 - "App core and monitoring"
Cohesion: 0.83
Nodes (4): App(), Alerts(), Monitoring(), timeAgo()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `collect_state()` connect `State collector (Python)` to `Reference web server`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Why does `make_handler()` connect `Reference web server` to `State collector (Python)`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Why does `App()` connect `App core and monitoring` to `App shell and navigation`, `Incident and alert panels`, `Agents, services and sites panels`, `Glass UI primitives`, `Data derivation helpers`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._