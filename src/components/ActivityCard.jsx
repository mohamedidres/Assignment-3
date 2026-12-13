import { useState, memo } from 'react'
import PropTypes from 'prop-types'
import { formatMoney } from '../utils/helpers.js'

function ActivityCard({
  activity,
  currency,
  destinations,
  isDragging,
  onDragChange,
  onMove,
  previousId,
  downTarget,
  onOpen,
}) {
  const { id, title, notes, duration, cost, tags } = activity
  const [destinationId, setDestinationId] = useState('')
  const hasDestination = destinations.some((day) => day.id === destinationId)

  function openDialog(event, mode) {
    event.currentTarget.focus()
    onOpen(mode, id)
  }

  function startDrag(event) {
    event.dataTransfer.setData('text/plain', id)
    event.dataTransfer.effectAllowed = 'move'
    onDragChange({ activityId: id, activity })
  }

  return (
    <article
      id={`activity-${id}`}
      aria-label={title}
      tabIndex={-1}
      className={`space-y-2 rounded-md border border-slate-200 bg-white p-3 text-sm focus-visible:outline-2 focus-visible:outline-teal-800 ${isDragging ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start gap-2">
        <span
          aria-hidden="true"
          draggable
          onDragStart={startDrag}
          onDragEnd={() => onDragChange(null)}
          className="mt-0.5 shrink-0 cursor-grab text-base leading-none text-slate-500"
        >
          ⠿
        </span>
        <h3 className="min-w-0 font-semibold wrap-break-word">{title}</h3>
      </div>

      {notes && (
        <p className="line-clamp-2 leading-snug text-slate-600 wrap-break-word">
          {notes}
        </p>
      )}
      <p className="font-medium text-slate-700">
        {duration} min <span aria-hidden="true">·</span>{' '}
        {formatMoney(cost, currency)}
      </p>
      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Categories">
          {tags.map((tag) => (
            <li
              key={tag}
              className="rounded-sm bg-teal-50 px-1.5 py-0.5 text-xs font-medium text-teal-800"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-2 text-slate-600">
        <button
          type="button"
          onClick={(event) => openDialog(event, 'view')}
          aria-label={`View details for ${title}`}
        >
          View details
        </button>
        <button
          type="button"
          onClick={(event) => openDialog(event, 'edit')}
          aria-label={`Edit ${title}`}
        >
          Edit
        </button>
        <button
          type="button"
          onClick={(event) => openDialog(event, 'delete')}
          aria-label={`Delete ${title}`}
        >
          Delete
        </button>
      </div>
      <div className="space-y-2 border-t border-slate-100 pt-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              onMove(activity, activity.dayId, previousId, true, 'up')
            }
            disabled={!previousId}
            aria-label={`Move up: ${title}`}
            className="rounded-md border border-slate-300 px-2 py-1 text-teal-800 disabled:text-slate-500"
          >
            Move up
          </button>
          <button
            type="button"
            onClick={() => onMove(activity, activity.dayId, downTarget, true)}
            disabled={downTarget === undefined}
            aria-label={`Move down: ${title}`}
            className="rounded-md border border-slate-300 px-2 py-1 text-teal-800 disabled:text-slate-500"
          >
            Move down
          </button>
        </div>
        {destinations.length > 0 && (
          <div className="flex flex-wrap items-end gap-2">
            <label className="grid min-w-0 flex-1 gap-1 text-xs font-medium">
              Move to day
              <select
                aria-label={`Move to day for ${title}`}
                value={hasDestination ? destinationId : ''}
                onChange={(event) => setDestinationId(event.target.value)}
                className="w-full min-w-0 rounded-md border border-slate-300 bg-white px-2 py-1 text-sm"
              >
                <option value="">Choose a day</option>
                {destinations.map((day) => (
                  <option key={day.id} value={day.id}>
                    {day.title}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              disabled={!hasDestination}
              onClick={() => onMove(activity, destinationId, null, true)}
              aria-label={`Move ${title} to selected day`}
              className="rounded-md border border-slate-300 px-2 py-1 text-teal-800 disabled:text-slate-500"
            >
              Move
            </button>
          </div>
        )}
      </div>
    </article>
  )
}

ActivityCard.propTypes = {
  activity: PropTypes.shape({
    dayId: PropTypes.string.isRequired,
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    notes: PropTypes.string.isRequired,
    duration: PropTypes.number.isRequired,
    cost: PropTypes.number.isRequired,
    tags: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
  currency: PropTypes.oneOf(['EGP', 'USD', 'EUR']).isRequired,
  destinations: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
    }),
  ).isRequired,
  isDragging: PropTypes.bool.isRequired,
  onDragChange: PropTypes.func.isRequired,
  onMove: PropTypes.func.isRequired,
  previousId: PropTypes.string,
  downTarget: PropTypes.string,
  onOpen: PropTypes.func.isRequired,
}

export default memo(ActivityCard)
