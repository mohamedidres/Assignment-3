# SW302 final review

This review uses the supplied Phase 16 checklist. Browser checks used an isolated Edge profile. The final code change was limited to Header.

| Area | Evidence and scope |
| --- | --- |
| Structure | Reviewed main, App, TripProvider, the trip and sync reducers, components, utilities, storage, API and MSW handlers. The provider owns shared trip state. |
| Days and activities | Phase 15 browser tests created, renamed and archived a day, then exercised activity creation, viewing, editing, moving and deletion. Archiving hides the day and retains its data. |
| Rollups and warnings | Phase 15 checked the seeded total of 151,425 L.E. and budget warning. Reviewed the daily duration and cost selectors and the overpacked warning for scheduled days above 720 minutes. |
| Search and URL | Final preview produced ?q=Metro&tag=Transit and 65 matching cards. A separate unmatched query displayed the empty state. Reviewed popstate handling. |
| Movement and history | Earlier checks covered simulated drag and drop, keyboard moves between days, reordering, Undo and Redo. Extended physical pointer dragging remains a manual check. |
| Persistence and sync | Final preview retained an offline deletion after reload. Reopening online with one queued edit left it pending initially. The queue drained without interaction during the periodic retry window. Earlier testing also covered reconnect. |
| Optimistic updates | In the final preview, a deletion showed five activities and one pending change before HTTP 500 restored all six. HTTP 409 opened the comparison, Escape retained it and Use Server Version resolved it. Earlier tests exercised Keep My Version. |
| Header | At widths of 768 and 1280 CSS pixels the three controls shared a vertical center. At 320 pixels the controls wrapped. Switching to Dark left history and the pending queue empty. |
| Recovery | A temporary browser-only formatting exception triggered the ErrorBoundary. Removing the fault and reloading restored the planner. The startup message and hydration skeleton were checked in source. |
| Performance | Reviewed memoization, lazy imports, cache manifest and list windowing. Earlier 30 and 31 item fixtures mounted 30 and four cards respectively. See [trace and analysis](PERFORMANCE-NOTES.md). |
| Accessibility | See [nine-state audit and keyboard checks](ACCESSIBILITY-AUDIT.md). A screen reader and macOS shortcuts were outside this browser run. |

The sample itinerary was restored in the test profile. No test hooks or browser overrides are included in the app.
