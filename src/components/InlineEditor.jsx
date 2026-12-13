import { useEffect, useId, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { validateDayTitle } from '../utils/validators.js'

export default function InlineEditor({ title, onSave }) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const errorId = useId()
  const inputRef = useRef(null)
  const editButtonRef = useRef(null)
  const restoreFocus = useRef(false)

  useEffect(() => {
    if (isEditing) {
      inputRef.current.focus()
    } else if (restoreFocus.current) {
      editButtonRef.current.focus()
      restoreFocus.current = false
    }
  }, [isEditing])

  function startEditing() {
    setDraft(title)
    setIsEditing(true)
  }

  function closeEditor() {
    restoreFocus.current = true
    setIsEditing(false)
    setError('')
  }

  function cancelOnEscape(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeEditor()
    }
  }

  function saveTitle(event) {
    event.preventDefault()
    const { title, error } = validateDayTitle(draft)

    if (error) {
      setError(error)
      return
    }

    onSave(title)
    closeEditor()
  }

  if (!isEditing) {
    return (
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="min-w-0 font-semibold wrap-break-word">{title}</h2>
        <button
          ref={editButtonRef}
          type="button"
          onClick={startEditing}
          aria-label={`Edit title for ${title}`}
          className="shrink-0 rounded-sm text-sm font-medium text-teal-800 hover:underline"
        >
          Edit title
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={saveTitle} data-inline-editor className="space-y-2 text-sm">
      <label className="grid gap-1 font-medium">
        Day title (required)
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
          aria-describedby={error ? errorId : undefined}
          className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5"
        />
      </label>
      {error && (
        <p id={errorId} role="alert" className="text-red-700">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          onKeyDown={cancelOnEscape}
          className="rounded-md bg-teal-800 px-3 py-1.5 font-medium text-white"
        >
          Save
        </button>
        <button
          type="button"
          onKeyDown={cancelOnEscape}
          onClick={closeEditor}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

InlineEditor.propTypes = {
  title: PropTypes.string.isRequired,
  onSave: PropTypes.func.isRequired,
}
