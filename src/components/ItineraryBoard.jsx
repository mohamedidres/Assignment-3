import { useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import DayColumn from './DayColumn.jsx'

export default function ItineraryBoard({
  days,
  currency,
  activities,
  visibleActivities,
  hasFilters,
  onRenameDay,
  onArchiveDay,
  onAddActivity,
  onUpdateActivity,
  onDeleteActivity,
  onMoveActivity,
}) {
  const boardRef = useRef(null)
  const [drag, setDrag] = useState(null)
  const columns = useMemo(
    () =>
      days.map((day) => ({
        day,
        dayActivities: activities.filter(
          (activity) => activity.dayId === day.id,
        ),
      })),
    [days, activities],
  )

  return (
    <>
      {hasFilters && visibleActivities.length === 0 && (
        <p className="rounded-md border border-slate-200 bg-white p-3 text-sm text-slate-600">
          No activities match your filters. Clear or change your filters to see
          more activities.
        </p>
      )}
      <section
        ref={boardRef}
        aria-label="Itinerary board"
        tabIndex={-1}
        className="flex items-start gap-4 overflow-x-auto rounded-md pb-3 focus-visible:outline-2 focus-visible:outline-teal-800"
      >
        {days.length === 0 && (
          <p className="rounded-md border border-slate-200 bg-white p-3 text-sm text-slate-600">
            No active days. Add a day to start planning.
          </p>
        )}
        {columns.map(({ day, dayActivities }) => (
          <DayColumn
            key={day.id}
            dayId={day.id}
            title={day.title}
            destinations={days}
            drag={drag}
            onDragChange={setDrag}
            onMoveActivity={onMoveActivity}
            currency={currency}
            isUnscheduled={day.isUnscheduled}
            onRename={(title) => onRenameDay(day.id, title)}
            onArchive={() => {
              boardRef.current.focus({ preventScroll: true })
              onArchiveDay(day.id)
            }}
            onAddActivity={(fields) => onAddActivity(day.id, fields)}
            onUpdateActivity={onUpdateActivity}
            onDeleteActivity={onDeleteActivity}
            activities={dayActivities}
            visibleActivities={visibleActivities.filter(
              (activity) => activity.dayId === day.id,
            )}
          />
        ))}
      </section>
    </>
  )
}

ItineraryBoard.propTypes = {
  days: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      isUnscheduled: PropTypes.bool.isRequired,
    }),
  ).isRequired,
  currency: PropTypes.oneOf(['EGP', 'USD', 'EUR']).isRequired,
  onRenameDay: PropTypes.func.isRequired,
  onArchiveDay: PropTypes.func.isRequired,
  onAddActivity: PropTypes.func.isRequired,
  onUpdateActivity: PropTypes.func.isRequired,
  onDeleteActivity: PropTypes.func.isRequired,
  onMoveActivity: PropTypes.func.isRequired,
  hasFilters: PropTypes.bool.isRequired,
  visibleActivities: PropTypes.arrayOf(
    PropTypes.shape({ dayId: PropTypes.string.isRequired }),
  ).isRequired,
  activities: PropTypes.arrayOf(
    PropTypes.shape({ dayId: PropTypes.string.isRequired }),
  ).isRequired,
}
