import { useCallback, useRef, useState } from 'react'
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
  const [previous, setPrevious] = useState(null)
  let columns = previous?.groups
  if (
    previous?.days !== days ||
    previous.activities !== activities ||
    previous.visibleActivities !== visibleActivities
  ) {
    const groups = new Map(
      days.map((day) => [day.id, { day, all: [], visible: [] }]),
    )
    for (const item of activities) groups.get(item.dayId).all.push(item)
    for (const item of visibleActivities)
      groups.get(item.dayId).visible.push(item)
    for (const [id, group] of groups) {
      for (const key of ['all', 'visible']) {
        const old = previous?.groups.get(id)?.[key]
        if (
          old?.length === group[key].length &&
          old.every((item, i) => item === group[key][i])
        )
          group[key] = old
      }
    }
    columns = groups
    setPrevious({ groups, days, activities, visibleActivities })
  }
  const archive = useCallback(
    function archive(id) {
      boardRef.current.focus({ preventScroll: true })
      onArchiveDay(id)
    },
    [onArchiveDay],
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
        {Array.from(columns.values()).map(({ day, all, visible }) => (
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
            onRename={onRenameDay}
            onArchive={archive}
            onAddActivity={onAddActivity}
            onUpdateActivity={onUpdateActivity}
            onDeleteActivity={onDeleteActivity}
            activities={all}
            visibleActivities={visible}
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
