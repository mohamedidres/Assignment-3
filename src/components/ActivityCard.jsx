import PropTypes from 'prop-types'
import { formatMoney } from '../utils/helpers.js'

export default function ActivityCard({ activity, currency, onOpen }) {
  const { id, title, notes, duration, cost, tags } = activity

  function openDialog(event, mode) {
    event.currentTarget.focus()
    onOpen(mode, id)
  }

  return (
    <article className="space-y-2 rounded-md border border-slate-200 bg-white p-3 text-sm">
      <div className="flex items-start gap-2">
        <span
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-base leading-none text-slate-500"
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
    </article>
  )
}

ActivityCard.propTypes = {
  activity: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    notes: PropTypes.string.isRequired,
    duration: PropTypes.number.isRequired,
    cost: PropTypes.number.isRequired,
    tags: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
  currency: PropTypes.oneOf(['EGP', 'USD', 'EUR']).isRequired,
  onOpen: PropTypes.func.isRequired,
}
