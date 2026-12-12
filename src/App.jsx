import { useContext } from 'react'
import Header from './components/Header.jsx'
import ItineraryBoard from './components/ItineraryBoard.jsx'
import Toolbar from './components/Toolbar.jsx'
import { TripContext } from './context/TripProvider.jsx'

export default function App() {
  const { state, dispatch } = useContext(TripContext)
  const { trip, days, activities } = state
  const activeDays = days.filter((day) => !day.archived)
  const activeDayIds = new Set(activeDays.map((day) => day.id))
  const activeActivities = activities.filter((activity) =>
    activeDayIds.has(activity.dayId),
  )
  const totalCost = activeActivities.reduce(
    (sum, activity) => sum + activity.cost,
    0,
  )
  const unscheduledDay = activeDays.find((day) => day.isUnscheduled)
  const scheduledCount = activeActivities.filter(
    (activity) => activity.dayId !== unscheduledDay?.id,
  ).length
  const categories = [
    ...new Set(activeActivities.flatMap((activity) => activity.tags)),
  ].sort()

  function updateBudget(budget) {
    dispatch({ type: 'SET_BUDGET', payload: budget })
  }

  function addDay(title) {
    dispatch({
      type: 'ADD_DAY',
      payload: {
        id: crypto.randomUUID(),
        title,
        archived: false,
        isUnscheduled: false,
        version: 1,
        lastModifiedAt: new Date().toISOString(),
      },
    })
  }

  function renameDay(id, title) {
    dispatch({
      type: 'RENAME_DAY',
      payload: { id, title, lastModifiedAt: new Date().toISOString() },
    })
  }

  function archiveDay(id) {
    dispatch({
      type: 'ARCHIVE_DAY',
      payload: { id, lastModifiedAt: new Date().toISOString() },
    })
  }

  function addActivity(dayId, fields) {
    dispatch({
      type: 'ADD_ACTIVITY',
      payload: {
        ...fields,
        id: crypto.randomUUID(),
        dayId,
        version: 1,
        lastModifiedAt: new Date().toISOString(),
      },
    })
  }

  function updateActivity(id, fields) {
    dispatch({
      type: 'UPDATE_ACTIVITY',
      payload: { ...fields, id, lastModifiedAt: new Date().toISOString() },
    })
  }

  function deleteActivity(id) {
    dispatch({ type: 'DELETE_ACTIVITY', payload: { id } })
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        tripName={trip.title}
        budget={trip.budget}
        onBudgetChange={updateBudget}
        totalCost={totalCost}
        scheduledCount={scheduledCount}
      />
      <main className="mx-auto min-w-0 max-w-7xl space-y-4 px-4 py-6 sm:px-6">
        <Toolbar categories={categories} onAddDay={addDay} />
        <ItineraryBoard
          days={activeDays}
          activities={activeActivities}
          onRenameDay={renameDay}
          onArchiveDay={archiveDay}
          onAddActivity={addActivity}
          onUpdateActivity={updateActivity}
          onDeleteActivity={deleteActivity}
        />
      </main>
    </div>
  )
}
