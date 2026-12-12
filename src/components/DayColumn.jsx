import PropTypes from 'prop-types'
import ActivityCard from './ActivityCard.jsx'

export default function DayColumn({ title, activities }) {
  const totalDuration = activities.reduce(
    (sum, activity) => sum + activity.duration,
    0,
  )
  const totalCost = activities.reduce((sum, activity) => sum + activity.cost, 0)

  return (
    <section
      aria-label={title}
      className="min-w-[min(100%,18rem)] flex-1 space-y-3 rounded-md border border-slate-200 bg-slate-100 p-3"
    >
      <header className="space-y-2">
        <h2 className="font-semibold">{title}</h2>
        <p className="text-sm text-slate-600">
          {totalDuration} min <span aria-hidden="true">·</span>{' '}
          {totalCost.toLocaleString('en-EG')} L.E.
        </p>
        <div className="flex flex-wrap gap-3 text-sm text-slate-600">
          <button type="button" disabled aria-label={`Edit title for ${title}`}>
            Edit title
          </button>
          <button type="button" disabled aria-label={`Archive ${title}`}>
            Archive
          </button>
        </div>
      </header>

      {activities.map((activity) => (
        <ActivityCard key={activity.id} activity={activity} />
      ))}
      {activities.length === 0 && (
        <p className="rounded-md border border-dashed border-slate-300 p-3 text-sm text-slate-600">
          No activities yet.
        </p>
      )}

      <button
        type="button"
        disabled
        aria-label={`Add Activity to ${title}`}
        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-teal-800"
      >
        Add Activity
      </button>
    </section>
  )
}

DayColumn.propTypes = {
  title: PropTypes.string.isRequired,
  activities: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      duration: PropTypes.number.isRequired,
      cost: PropTypes.number.isRequired,
    }),
  ).isRequired,
}
