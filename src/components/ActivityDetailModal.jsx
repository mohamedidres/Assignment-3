import { closeDialog } from '../utils/dialog.js'
import { useEffect, useId, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { formatMoney } from '../utils/helpers.js'
import { activityCategories, validateActivity } from '../utils/validators.js'

export default function ActivityDetailModal({
  mode,
  activity,
  dayTitle,
  currency,
  onSave,
  onClose,
}) {
  const isView = mode === 'view'
  const heading = {
    add: 'Add activity',
    view: 'Activity details',
    edit: 'Edit activity',
  }[mode]
  const [draft, setDraft] = useState(() => ({
    title: activity?.title ?? '',
    notes: activity?.notes ?? '',
    duration: activity ? String(activity.duration) : '',
    cost: activity ? String(activity.cost) : '',
    tags: activity?.tags ?? [],
  }))
  const [errors, setErrors] = useState({})
  const id = useId()
  const dialogRef = useRef(null)
  const firstControlRef = useRef(null)
  const lastControlRef = useRef(null)
  const inputClass =
    'w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-normal'
  const secondaryButtonClass = 'rounded-md border border-slate-300 px-3 py-2'

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    firstControlRef.current.focus()

    return () => closeDialog(dialog)
  }, [])

  function closeModal() {
    dialogRef.current.close()
    onClose()
  }

  function updateField(name, value) {
    setDraft({ ...draft, [name]: value })
    setErrors({ ...errors, [name]: undefined })
  }

  function toggleCategory(tag, checked) {
    const tags = checked
      ? [...draft.tags, tag]
      : draft.tags.filter((item) => item !== tag)
    updateField('tags', tags)
  }

  function saveActivity(event) {
    event.preventDefault()
    const { errors, fields } = validateActivity(draft)

    if (!fields) {
      setErrors(errors)
      requestAnimationFrame(() =>
        dialogRef.current?.querySelector('[aria-invalid="true"]')?.focus(),
      )
      return
    }

    dialogRef.current.close()
    onSave(fields)
  }

  function wrapTab(event) {
    if (event.key !== 'Tab') {
      return
    }

    const firstControl = firstControlRef.current
    const lastControl = isView ? firstControl : lastControlRef.current
    if (event.shiftKey && event.target === firstControl) {
      event.preventDefault()
      lastControl.focus()
    } else if (!event.shiftKey && event.target === lastControl) {
      event.preventDefault()
      firstControl.focus()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-heading`}
      aria-describedby={`${id}-day`}
      onCancel={(event) => {
        event.preventDefault()
        closeModal()
      }}
      onKeyDown={wrapTab}
      className="m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-md border border-slate-200 bg-white p-5 text-slate-900 backdrop:bg-slate-900/40"
    >
      <h2 id={`${id}-heading`} className="text-lg font-semibold">
        {heading}
      </h2>
      <p
        id={`${id}-day`}
        className="mt-1 text-sm text-slate-600 wrap-break-word"
      >
        Day: {dayTitle}
      </p>

      {isView ? (
        <div className="mt-4 space-y-4 text-sm">
          <dl className="space-y-3 wrap-break-word">
            <div>
              <dt className="font-semibold">Title</dt>
              <dd>{activity.title}</dd>
            </div>
            <div>
              <dt className="font-semibold">Notes</dt>
              <dd className="whitespace-pre-wrap">
                {activity.notes || 'No notes'}
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Duration</dt>
              <dd>{activity.duration} min</dd>
            </div>
            <div>
              <dt className="font-semibold">Estimated cost</dt>
              <dd>{formatMoney(activity.cost, currency)}</dd>
            </div>
            <div>
              <dt className="font-semibold">Categories</dt>
              <dd>{activity.tags.join(', ') || 'No categories'}</dd>
            </div>
          </dl>
          <div className="flex justify-end">
            <button
              ref={firstControlRef}
              type="button"
              onClick={closeModal}
              className={secondaryButtonClass}
            >
              Close
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={saveActivity}
          noValidate
          className="mt-4 space-y-3 text-sm"
        >
          <div>
            <label className="grid gap-1 font-medium">
              Title (required)
              <input
                ref={firstControlRef}
                type="text"
                name="title"
                required
                value={draft.title}
                onChange={(event) => updateField('title', event.target.value)}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={
                  errors.title ? `${id}-title-error` : undefined
                }
                className={inputClass}
              />
            </label>
            {errors.title && (
              <p id={`${id}-title-error`} role="alert" className="text-red-700">
                {errors.title}
              </p>
            )}
          </div>
          <div>
            <label className="grid gap-1 font-medium">
              Notes (optional)
              <textarea
                name="notes"
                rows={3}
                value={draft.notes}
                onChange={(event) => updateField('notes', event.target.value)}
                aria-invalid={Boolean(errors.notes)}
                aria-describedby={
                  errors.notes ? `${id}-notes-error` : undefined
                }
                className={inputClass}
              />
            </label>
            {errors.notes && (
              <p id={`${id}-notes-error`} role="alert" className="text-red-700">
                {errors.notes}
              </p>
            )}
          </div>
          <div>
            <label className="grid gap-1 font-medium">
              Duration (minutes) (required)
              <input
                type="number"
                name="duration"
                min="1"
                step="1"
                required
                value={draft.duration}
                onChange={(event) =>
                  updateField('duration', event.target.value)
                }
                aria-invalid={Boolean(errors.duration)}
                aria-describedby={
                  errors.duration ? `${id}-duration-error` : undefined
                }
                className={inputClass}
              />
            </label>
            {errors.duration && (
              <p
                id={`${id}-duration-error`}
                role="alert"
                className="text-red-700"
              >
                {errors.duration}
              </p>
            )}
          </div>
          <div>
            <label className="grid gap-1 font-medium">
              Estimated cost (L.E.) (required)
              <input
                type="number"
                name="cost"
                min="0"
                step="any"
                required
                value={draft.cost}
                onChange={(event) => updateField('cost', event.target.value)}
                aria-invalid={Boolean(errors.cost)}
                aria-describedby={errors.cost ? `${id}-cost-error` : undefined}
                className={inputClass}
              />
            </label>
            {errors.cost && (
              <p id={`${id}-cost-error`} role="alert" className="text-red-700">
                {errors.cost}
              </p>
            )}
          </div>
          <fieldset
            aria-describedby={errors.tags ? `${id}-tags-error` : undefined}
          >
            <legend className="font-medium">Categories (optional)</legend>
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-2">
              {activityCategories.map((tag) => (
                <label key={tag} className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    name="tags"
                    value={tag}
                    checked={draft.tags.includes(tag)}
                    onChange={(event) =>
                      toggleCategory(tag, event.target.checked)
                    }
                    className="accent-teal-800"
                  />
                  {tag}
                </label>
              ))}
            </div>
            {errors.tags && (
              <p id={`${id}-tags-error`} role="alert" className="text-red-700">
                {errors.tags}
              </p>
            )}
          </fieldset>
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button
              type="submit"
              className="rounded-md bg-teal-800 px-3 py-2 font-medium text-white"
            >
              Save Activity
            </button>
            <button
              ref={lastControlRef}
              type="button"
              onClick={closeModal}
              className={secondaryButtonClass}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </dialog>
  )
}

ActivityDetailModal.propTypes = {
  mode: PropTypes.oneOf(['add', 'view', 'edit']).isRequired,
  activity: PropTypes.shape({
    title: PropTypes.string.isRequired,
    notes: PropTypes.string.isRequired,
    duration: PropTypes.number.isRequired,
    cost: PropTypes.number.isRequired,
    tags: PropTypes.arrayOf(PropTypes.string).isRequired,
  }),
  dayTitle: PropTypes.string.isRequired,
  currency: PropTypes.oneOf(['EGP', 'USD', 'EUR']).isRequired,
  onSave: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
}
