import { useState, useContext } from 'react'
import { TripContext } from '../context/TripProvider.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
export default function DatasetControls() {
  const { canReset, resetTrip } = useContext(TripContext)
  const [choice, setChoice] = useState('')
  return (
    <section
      aria-label="Development tools"
      className="flex flex-wrap gap-3 text-sm text-teal-800"
    >
      {['Load 520 Activities', 'Restore Sample Trip'].map((label) => (
        <button
          key={label}
          disabled={!canReset}
          onClick={() => setChoice(label)}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 disabled:opacity-60"
        >
          {label}
        </button>
      ))}
      {!canReset && (
        <span>
          Sync pending changes and resolve conflicts before resetting.
        </span>
      )}
      {choice && canReset && (
        <ConfirmDialog
          title={choice + '?'}
          message="This development reset replaces the current itinerary and mock server data, saves locally and clears Undo and Redo history."
          confirmLabel={choice}
          onCancel={() => setChoice('')}
          onConfirm={() => {
            resetTrip(choice === 'Load 520 Activities')
            setChoice('')
          }}
        />
      )}
    </section>
  )
}
