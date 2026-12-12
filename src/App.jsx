import { useContext, useMemo, useState } from 'react'
import Header from './components/Header.jsx'
import ItineraryBoard from './components/ItineraryBoard.jsx'
import Toolbar from './components/Toolbar.jsx'
import { TripContext } from './context/TripProvider.jsx'
import { totalActivityCost } from './utils/helpers.js'

export default function App() {
  const { state, dispatch } = useContext(TripContext)
  const { trip, days, activities } = state
  const [currency, setCurrency] = useState('EGP')
  const activeDays = useMemo(() => days.filter((day) => !day.archived), [days])
  const activeActivities = useMemo(() => {
    const activeDayIds = new Set(activeDays.map((day) => day.id))
    return activities.filter((activity) => activeDayIds.has(activity.dayId))
  }, [activeDays, activities])

  const {
    totalCost,
    scheduledCount,
    scheduledDayCount,
    remainingBudget,
    budgetUsagePercentage,
  } = useMemo(() => {
    const totalCost = totalActivityCost(activeActivities)
    const activeColumnCount = activeDays.length
    const unscheduledDay = activeDays.find((day) => day.isUnscheduled)
    const scheduledCount = activeActivities.filter(
      (activity) => activity.dayId !== unscheduledDay?.id,
    ).length
    const percentage =
      trip.budget === 0 && totalCost === 0 ? 0 : (totalCost / trip.budget) * 100

    return {
      totalCost,
      scheduledCount,
      scheduledDayCount: activeColumnCount - Number(Boolean(unscheduledDay)),
      remainingBudget: trip.budget - totalCost,
      budgetUsagePercentage: Number.isFinite(percentage) ? percentage : null,
    }
  }, [activeActivities, activeDays, trip.budget])

  const categories = useMemo(
    () =>
      [
        ...new Set(activeActivities.flatMap((activity) => activity.tags)),
      ].sort(),
    [activeActivities],
  )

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
        scheduledDayCount={scheduledDayCount}
        remainingBudget={remainingBudget}
        budgetUsagePercentage={budgetUsagePercentage}
        currency={currency}
        onCurrencyChange={setCurrency}
      />
      <main className="mx-auto min-w-0 max-w-7xl space-y-4 px-4 py-6 sm:px-6">
        <Toolbar
          categories={categories}
          onAddDay={addDay}
          budget={trip.budget}
          totalCost={totalCost}
          scheduledCount={scheduledCount}
          currency={currency}
        />
        <ItineraryBoard
          days={activeDays}
          currency={currency}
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
