import { useContext } from 'react'
import Header from './components/Header.jsx'
import ItineraryBoard from './components/ItineraryBoard.jsx'
import Toolbar from './components/Toolbar.jsx'
import { TripContext } from './context/TripProvider.jsx'

export default function App() {
  const { state, dispatch } = useContext(TripContext)
  const { trip, days, activities } = state
  const totalCost = activities.reduce((sum, activity) => sum + activity.cost, 0)
  const unscheduledDay = days.find((day) => day.isUnscheduled)
  const scheduledCount = activities.filter(
    (activity) => activity.dayId !== unscheduledDay?.id,
  ).length
  const categories = [
    ...new Set(activities.flatMap((activity) => activity.tags)),
  ].sort()

  function updateBudget(budget) {
    dispatch({ type: 'SET_BUDGET', payload: budget })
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
        <Toolbar categories={categories} />
        <ItineraryBoard days={days} activities={activities} />
      </main>
    </div>
  )
}
