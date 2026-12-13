import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { formatMoney } from '../utils/helpers.js'
import { activityCategories, validateDayTitle } from '../utils/validators.js'

export default function Toolbar({
  syncControls,
  searchQuery,
  selectedTag,
  onSearchChange,
  onTagChange,
  onClearFilters,
  matchingCount,
  onAddDay,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  canQuickAdd,
  onQuickAdd,
  budget,
  totalCost,
  scheduledCount,
  currency,
}) {
  const [isAdding, setIsAdding] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef(null)
  const addButtonRef = useRef(null)

  useEffect(() => {
    if (isAdding) {
      inputRef.current.focus()
    }
  }, [isAdding])

  function closeForm() {
    setIsAdding(false)
    setDraft('')
    setError('')
    addButtonRef.current.focus()
  }

  function cancelOnEscape(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeForm()
    }
  }

  function submitDay(event) {
    event.preventDefault()
    const { title, error } = validateDayTitle(draft)

    if (error) {
      setError(error)
      return
    }

    onAddDay(title)
    closeForm()
  }

  const secondaryButtonClass =
    'rounded-md border border-slate-300 bg-slate-100 px-3 py-2 font-medium text-slate-600 disabled:opacity-50'

  return (
    <section
      aria-label="Itinerary controls"
      className="flex flex-wrap items-end justify-between gap-4 rounded-md border border-slate-200 bg-white p-3 text-sm"
    >
      <div className="flex min-w-0 flex-wrap items-end gap-3">
        <label className="grid min-w-0 gap-1 font-medium">
          Search activities
          <input
            type="search"
            name="q"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Activity title or notes"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-600 sm:w-60"
          />
        </label>
        <label className="grid gap-1 font-medium">
          Activity category
          <select
            name="tag"
            value={selectedTag}
            onChange={(event) => onTagChange(event.target.value)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900"
          >
            <option value="All">All categories</option>
            {activityCategories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={onClearFilters}
          className={secondaryButtonClass}
        >
          Clear Filters
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          ref={addButtonRef}
          onClick={() => setIsAdding(true)}
          aria-expanded={isAdding}
          className="rounded-md border border-teal-800 bg-teal-50 px-3 py-2 font-medium text-teal-800"
        >
          Add Day
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.currentTarget.focus()
            onQuickAdd()
          }}
          disabled={!canQuickAdd}
          id="quick-add"
          aria-keyshortcuts="Control+N Meta+N"
          title="Ctrl+N or Cmd+N when available"
          className={secondaryButtonClass}
        >
          Quick Add Activity
        </button>
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo last trip change"
          aria-keyshortcuts="Control+Z Meta+Z"
          title="Ctrl+Z or Cmd+Z"
          className={secondaryButtonClass}
        >
          Undo
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo last undone trip change"
          aria-keyshortcuts="Control+Y Meta+Y"
          title="Ctrl+Y or Cmd+Y"
          className={secondaryButtonClass}
        >
          Redo
        </button>
      </div>
      {isAdding && (
        <form
          onSubmit={submitDay}
          data-inline-editor
          className="w-full border-t border-slate-200 pt-3"
        >
          <div className="flex flex-wrap items-end gap-2">
            <label className="grid min-w-0 gap-1 font-medium">
              New day title (required)
              <input
                ref={inputRef}
                aria-required="true"
                type="text"
                onKeyDown={cancelOnEscape}
                value={draft}
                onChange={(event) => {
                  setDraft(event.target.value)
                  setError('')
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'new-day-error' : undefined}
                className="w-full rounded-md border border-slate-300 px-3 py-2 sm:w-60"
              />
            </label>
            <button
              type="submit"
              onKeyDown={cancelOnEscape}
              className="rounded-md bg-teal-800 px-3 py-2 font-medium text-white"
            >
              Create day
            </button>
            <button
              type="button"
              onKeyDown={cancelOnEscape}
              onClick={closeForm}
              className={secondaryButtonClass}
            >
              Cancel
            </button>
          </div>
          {error && (
            <p id="new-day-error" role="alert" className="mt-1 text-red-700">
              {error}
            </p>
          )}
        </form>
      )}
      <p className="w-full border-t border-slate-200 pt-3 text-slate-600">
        Estimated spending {formatMoney(totalCost, currency)} /{' '}
        {formatMoney(budget, currency)}
        <span aria-hidden="true"> · </span>
        <span>Scheduled activities: {scheduledCount}</span>
        <span aria-hidden="true"> · </span>
        <span aria-live="polite" aria-atomic="true">
          <span className="sr-only">
            {selectedTag}, {searchQuery || 'all titles'}:{' '}
          </span>
          {matchingCount} matching{' '}
          {matchingCount === 1 ? 'activity' : 'activities'}
        </span>
      </p>
      <fieldset className="flex w-full flex-wrap items-end gap-x-4 gap-y-2 border-t border-slate-200 pt-3 text-slate-700">
        <legend className="pr-2 text-xs font-semibold text-slate-600">
          Mock server
        </legend>
        <label className="grid gap-1 font-medium">
          Response mode
          <select
            id="mock-response-mode"
            value={syncControls.mode}
            onChange={(event) => syncControls.onModeChange(event.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2 py-1.5"
          >
            <option value="normal">Normal</option>
            <option value="error">Server Error 500</option>
            <option value="conflict">Conflict 409</option>
          </select>
        </label>
        <button
          type="button"
          disabled={!syncControls.canSync}
          onClick={syncControls.onSync}
          className={secondaryButtonClass}
        >
          Sync
        </button>
        {syncControls.hasConflict && (
          <button
            type="button"
            id="resolve-conflict"
            onClick={syncControls.onResolveConflict}
            className={secondaryButtonClass}
          >
            Resolve Conflict
          </button>
        )}
        <div aria-live="polite" className="space-y-1">
          <p>Synchronization: {syncControls.status}</p>
          <p>Pending mutations: {syncControls.pendingCount}</p>
        </div>
      </fieldset>
    </section>
  )
}

Toolbar.propTypes = {
  syncControls: PropTypes.shape({
    mode: PropTypes.string.isRequired,
    onModeChange: PropTypes.func.isRequired,
    status: PropTypes.string.isRequired,
    pendingCount: PropTypes.number.isRequired,
    canSync: PropTypes.bool.isRequired,
    onSync: PropTypes.func.isRequired,
    hasConflict: PropTypes.bool.isRequired,
    onResolveConflict: PropTypes.func.isRequired,
  }).isRequired,
  searchQuery: PropTypes.string.isRequired,
  selectedTag: PropTypes.oneOf(['All', ...activityCategories]).isRequired,
  onSearchChange: PropTypes.func.isRequired,
  onTagChange: PropTypes.func.isRequired,
  onClearFilters: PropTypes.func.isRequired,
  matchingCount: PropTypes.number.isRequired,
  onAddDay: PropTypes.func.isRequired,
  canUndo: PropTypes.bool.isRequired,
  canRedo: PropTypes.bool.isRequired,
  onUndo: PropTypes.func.isRequired,
  onRedo: PropTypes.func.isRequired,
  canQuickAdd: PropTypes.bool.isRequired,
  onQuickAdd: PropTypes.func.isRequired,
  budget: PropTypes.number.isRequired,
  totalCost: PropTypes.number.isRequired,
  scheduledCount: PropTypes.number.isRequired,
  currency: PropTypes.oneOf(['EGP', 'USD', 'EUR']).isRequired,
}
