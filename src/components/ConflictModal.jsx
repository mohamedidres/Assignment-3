import { closeDialog } from '../utils/dialog.js'
import { useEffect, useId, useRef } from 'react'
import PropTypes from 'prop-types'
import { readEntity } from '../context/conflicts.js'
import { formatMoney } from '../utils/helpers.js'

function displayFields(entity, kind, days) {
  if (!entity) return {}
  if (kind === 'budget' || kind === 'history') {
    return {
      Title: entity.title,
      Budget: formatMoney(entity.budget, 'EGP'),
      ...(kind === 'history' && {
        'Active days': entity.dayCount,
        Activities: entity.activityCount,
      }),
    }
  }

  const metadata = {
    Version: entity.version,
    'Last modified': entity.lastModifiedAt,
  }
  if (kind === 'day') {
    return {
      Title: entity.title,
      Archived: entity.archived ? 'Yes' : 'No',
      ...metadata,
    }
  }

  return {
    Title: entity.title,
    Notes: entity.notes || 'None',
    Duration: `${entity.duration} min`,
    'Estimated cost': formatMoney(entity.cost, 'EGP'),
    Categories: entity.tags.join(', ') || 'None',
    Day: days.find((day) => day.id === entity.dayId)?.title ?? entity.dayId,
    ...metadata,
  }
}

export default function ConflictModal({
  conflict,
  onKeep,
  onUseServer,
  onClose,
}) {
  const id = useId()
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const serverRef = useRef(null)
  const { target, draft, server, localDays } = conflict
  const serverEntity = readEntity(server.history.present, target)
  const localFields = displayFields(draft, target.kind, localDays)
  const serverFields = displayFields(
    serverEntity,
    target.kind,
    server.history.present.days,
  )
  const fields = [
    ...new Set([...Object.keys(localFields), ...Object.keys(serverFields)]),
  ]

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    closeRef.current.focus()
    return () => closeDialog(dialog)
  }, [])

  function closeWith(callback) {
    dialogRef.current.close()
    callback()
  }

  function wrapTab(event) {
    if (event.key !== 'Tab') return
    if (event.shiftKey && event.target === closeRef.current) {
      event.preventDefault()
      serverRef.current.focus()
    } else if (!event.shiftKey && event.target === serverRef.current) {
      event.preventDefault()
      closeRef.current.focus()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-details`}
      onCancel={(event) => {
        event.preventDefault()
        closeWith(onClose)
      }}
      onKeyDown={wrapTab}
      className="m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-md border border-slate-200 bg-white p-5 text-slate-900 backdrop:bg-slate-900/40"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id={`${id}-title`} className="text-lg font-semibold">
          Synchronization conflict
        </h2>
        <button
          ref={closeRef}
          type="button"
          onClick={() => closeWith(onClose)}
          className="rounded-md border border-slate-300 px-2 py-1 text-sm"
        >
          Close
        </button>
      </div>
      <p
        id={`${id}-details`}
        className="mt-2 text-sm text-slate-600 wrap-break-word"
      >
        The server has a different version of{' '}
        {draft?.title ?? serverEntity?.title ?? 'this trip'}. Choose which
        version to keep.
      </p>
      <table className="mt-4 w-full table-fixed border-collapse text-sm wrap-break-word">
        <thead className="bg-slate-100 text-left">
          <tr>
            <th scope="col" className="p-2">
              Field
            </th>
            <th scope="col" className="p-2">
              My draft
            </th>
            <th scope="col" className="p-2">
              Server version
            </th>
          </tr>
        </thead>
        <tbody>
          {fields.map((field) => {
            const differs = localFields[field] !== serverFields[field]
            return (
              <tr
                key={field}
                className={
                  differs
                    ? 'border-b border-amber-200 bg-amber-50'
                    : 'border-b border-slate-200'
                }
              >
                <th scope="row" className="p-2 text-left align-top">
                  {field}
                  {differs && (
                    <span className="block text-xs font-normal text-amber-950">
                      Different
                    </span>
                  )}
                </th>
                <td className="p-2 align-top whitespace-pre-wrap">
                  {localFields[field] ?? 'Removed or unavailable'}
                </td>
                <td className="p-2 align-top whitespace-pre-wrap">
                  {serverFields[field] ?? 'Removed or unavailable'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="mt-4 flex flex-wrap justify-end gap-2 text-sm">
        <button
          type="button"
          onClick={() => closeWith(onKeep)}
          className="rounded-md bg-teal-800 px-3 py-2 font-medium text-white"
        >
          Keep My Version
        </button>
        <button
          ref={serverRef}
          type="button"
          onClick={() => closeWith(onUseServer)}
          className="rounded-md border border-slate-300 px-3 py-2"
        >
          Use Server Version
        </button>
      </div>
    </dialog>
  )
}

ConflictModal.propTypes = {
  conflict: PropTypes.shape({
    target: PropTypes.shape({
      kind: PropTypes.string.isRequired,
      id: PropTypes.string,
    }).isRequired,
    draft: PropTypes.shape({ title: PropTypes.string }),
    server: PropTypes.shape({
      history: PropTypes.shape({
        present: PropTypes.shape({ days: PropTypes.array.isRequired })
          .isRequired,
      }).isRequired,
    }).isRequired,
    localDays: PropTypes.array.isRequired,
  }).isRequired,
  onKeep: PropTypes.func.isRequired,
  onUseServer: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
}
