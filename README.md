# Smart Trip & Itinerary Planner

An individual SW302 User Interface Development assignment for planning trips and organizing itineraries. Phase 1 sets up the React application and its development tools.

## Getting started

Use Node.js 20.19+ on the 20.x line, or Node.js 22.12 or later, with npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Keyboard shortcuts

- Ctrl/Cmd + Z undoes the last itinerary change.
- Ctrl/Cmd + Y restores the last undone change.
- Ctrl/Cmd + N opens Quick Add in Unscheduled Ideas when the browser delivers the shortcut. Browsers may reserve it for opening a new window. Use **Quick Add Activity** in the toolbar in that case.

Undo and Redo use in-memory itinerary snapshots for the current session.

## Project commands

- `npm run lint` checks the code with ESLint.
- `npm run build` creates the production build in `dist/`.
- `npm run preview` serves the production build locally after building.
- `npx prettier --check .` checks formatting.
