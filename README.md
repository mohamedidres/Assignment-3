# Smart Trip & Itinerary Planner

This SW302 React project organizes travel activities into days and an Unscheduled Ideas column. Plan a budget, compare daily totals, search the itinerary and rearrange activities with a mouse or keyboard.

## Setup

Use Node.js 20.19+ on the 20.x line or Node.js 22.12 or later, with npm. From the project directory run

```sh
npm install
npm run dev
```

Open the local address printed by Vite. To check the code and serve the production build, run

```sh
npm run lint
npm run build
npm run preview
```

Use the preview URL for offline testing. Development and preview normally use different ports, so they have separate browser storage.

## Try the planner

- Use **Add Day** to create a column, **Edit title** to rename it and **Archive** to hide it with its activities.
- Use **Add Activity** in a day or **Quick Add Activity** for unscheduled ideas. Drag the handle onto a card to insert before it or drop at the end to append. Keyboard users can use **Move up**, **Move down** and **Move to day**.
- Ctrl/Cmd+Z undoes a change and Ctrl/Cmd+Y redoes it. Ctrl/Cmd+N opens Quick Add when the browser delivers that shortcut. The visible button also works when the browser reserves it.
- Enter costs and budget in Egyptian pounds. Currency changes the display using the rates in the header. The theme button shows the active theme. Both settings reset on reload.

## Development tools and offline use

**Load 520 Activities** opens a confirmation dialog. Confirm to replace the entire itinerary with five columns of 104 activities each. Scroll inside a column or filter by category to compare the two rendering modes. **Restore Sample Trip** replaces everything with the original six activities. Both resets clear Undo and Redo, reset the mock server baseline and save locally. They cannot recover a previous trip. Finish syncing and resolve conflicts first.

Under **Mock server**, choose a response mode and make an edit.

| Mode | Expected behavior |
| --- | --- |
| Normal | The change appears immediately. MSW responds after about 900 ms. |
| Server Error 500 | The rejected edit rolls back. Later edits that still apply remain queued. |
| Conflict 409 | A simulated remote change pauses the queue. Compare both versions and choose **Keep My Version** or **Use Server Version**. Escape leaves the conflict available under **Resolve Conflict**. |

Return to **Normal** after testing. Timestamp-based updates use Last-Write-Wins. The server retains its value on a tie or invalid incoming timestamp.

Open the production preview online once and allow the worker to install. Then go offline and reload the same URL. The service worker caches HTML, CSS and JavaScript, including both modal chunks. MSW handles API calls. Browser localStorage holds the trip, history, pending edits and separate mock server data. Reconnecting requests synchronization. The app also checks every 30 seconds while open and offers **Sync** for manual retries. Clearing site data removes the local trip.

## Architecture & Engineering Trade-offs

I split the interface around the parts of the trip that the user sees. Header displays the budget, totals and display settings. Toolbar handles search, categories, history and mock server controls. ItineraryBoard groups the activities and renders one DayColumn per active day. Each column manages its own dialogs and scroll position. ActivityCard receives one activity and the callbacks it needs. That makes it possible to explain what a card does without following every update in the rest of the application.

TripProvider owns the shared state through React Context and useReducer. A change starts as an action, such as updating a title or moving an activity. The event handler creates IDs and timestamps before dispatch. The reducers can then calculate the next state without reading the clock, writing to storage or contacting the server. History keeps up to 20 previous snapshots. That makes Undo straightforward, but storing the same 520 activities over and over would use a lot of browser storage. The storage layer saves repeated activity records once and uses indexes to reconstruct large histories.

Search and category are separate from trip history. App reads the q and tag parameters when it starts and updates the current URL with replaceState as the user types. A popstate listener restores the filters during browser navigation. A shared link describes a view of the itinerary. The actual trip stays in the browser, so someone opening the link on a different computer needs the same data to see the same results.

For optimistic updates, the app shows an edit immediately and puts the mutation in a queue. The provider sends one request at a time. A successful response supplies a confirmed history, and the reducer replays any later pending edits on top of it. If a request fails with HTTP 500, the rejected change drops out of the queue. Replaying the remaining changes protects unrelated work. A conflict needs a user decision, so HTTP 409 pauses the queue and opens a comparison dialog.

The board groups activities by day and reuses unchanged lists. React.memo can skip cards and columns when their props stay the same. useCallback keeps shared handlers stable, and useMemo avoids repeating calculations such as daily totals. Columns with more than 30 visible activities render a small window of rows. Totals still use the full active data. Lazy imports keep the detail and conflict dialogs in separate build chunks.

One issue showed up when moving a card to the end of a long day with the keyboard. The move succeeded, but the destination card was outside the rendered window. Calling focus immediately sometimes found nothing. The column now scrolls to the destination and remembers the requested card ID. A layout effect focuses the card once React mounts it. Tracking the ID also keeps the focus target correct when the order changes.

## Submission evidence

- [Accessibility audit](docs/ACCESSIBILITY-AUDIT.md)
- [Performance trace and analysis](docs/PERFORMANCE-NOTES.md)
- [Production build](docs/BUILD-EVIDENCE.md)
- [Rubric review](docs/REVIEW.md)
