import { useRef } from 'react'
import PropTypes from 'prop-types'
import DayColumn from './DayColumn.jsx'

export default function ItineraryBoard({
  days,
  activities,
  onRenameDay,
  onArchiveDay,
  onAddActivity,
  onUpdateActivity,
  onDeleteActivity,
}) {
  const boardRef = useRef(null)

  return (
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
      {days.map((day) => (
        <DayColumn
          key={day.id}
          title={day.title}
          isUnscheduled={day.isUnscheduled}
          onRename={(title) => onRenameDay(day.id, title)}
          onArchive={() => {
            boardRef.current.focus({ preventScroll: true })
            onArchiveDay(day.id)
          }}
          onAddActivity={(fields) => onAddActivity(day.id, fields)}
          onUpdateActivity={onUpdateActivity}
          onDeleteActivity={onDeleteActivity}
          activities={activities.filter(
            (activity) => activity.dayId === day.id,
          )}
        />
      ))}
    </section>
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
  onRenameDay: PropTypes.func.isRequired,
  onArchiveDay: PropTypes.func.isRequired,
  onAddActivity: PropTypes.func.isRequired,
  onUpdateActivity: PropTypes.func.isRequired,
  onDeleteActivity: PropTypes.func.isRequired,
  activities: PropTypes.arrayOf(
    PropTypes.shape({ dayId: PropTypes.string.isRequired }),
  ).isRequired,
}
