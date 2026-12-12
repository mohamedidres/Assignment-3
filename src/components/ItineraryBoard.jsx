import PropTypes from 'prop-types'
import DayColumn from './DayColumn.jsx'

export default function ItineraryBoard({ days, activities }) {
  return (
    <section
      aria-label="Itinerary board"
      className="flex items-start gap-4 overflow-x-auto rounded-md pb-3 focus-visible:outline-2 focus-visible:outline-teal-800"
    >
      {days.map((day) => (
        <DayColumn
          key={day.id}
          title={day.title}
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
    }),
  ).isRequired,
  activities: PropTypes.arrayOf(
    PropTypes.shape({ dayId: PropTypes.string.isRequired }),
  ).isRequired,
}
