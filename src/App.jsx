import { useContext, useEffect, useMemo, useState } from 'react'
import Header from './components/Header.jsx'
import ItineraryBoard from './components/ItineraryBoard.jsx'
import Toolbar from './components/Toolbar.jsx'
import { TripContext } from './context/TripProvider.jsx'
import { filterActivities, totalActivityCost } from './utils/helpers.js'
import { activityCategories } from './utils/validators.js'

function readSelectedTag(params) {
  const tag = params.get('tag')
  return activityCategories.includes(tag) ? tag : 'All'
}

export default function App() {
  const { state, dispatch } = useContext(TripContext)
  const { trip, days, activities } = state
  const [currency, setCurrency] = useState('EGP')
  const [moveNotice, setMoveNotice] = useState(null)
  const [searchQuery, setSearchQuery] = useState(
    () => new URLSearchParams(window.location.search).get('q') ?? '',
  )
  const [selectedTag, setSelectedTag] = useState(() =>
    readSelectedTag(new URLSearchParams(window.location.search)),
  )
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

  const visibleActivities = useMemo(
    () => filterActivities(activeActivities, searchQuery, selectedTag),
    [activeActivities, searchQuery, selectedTag],
  )
  const hasFilters = Boolean(searchQuery.trim()) || selectedTag !== 'All'

  useEffect(() => {
    const url = new URL(window.location.href)
    const originalParams = url.searchParams.toString()

    if (searchQuery.trim()) {
      url.searchParams.set('q', searchQuery)
    } else {
      url.searchParams.delete('q')
    }

    if (selectedTag === 'All') {
      url.searchParams.delete('tag')
    } else {
      url.searchParams.set('tag', selectedTag)
    }

    if (url.searchParams.toString() !== originalParams) {
      window.history.replaceState(window.history.state, '', url)
    }
  }, [searchQuery, selectedTag])

  useEffect(() => {
    function restoreFilters() {
      const params = new URLSearchParams(window.location.search)
      setSearchQuery(params.get('q') ?? '')
      setSelectedTag(readSelectedTag(params))
    }

    window.addEventListener('popstate', restoreFilters)
    return () => window.removeEventListener('popstate', restoreFilters)
  }, [])

  const confirmedMove =
    moveNotice &&
    activities.some(
      (activity) =>
        activity.id === moveNotice.activityId &&
        activity.dayId === moveNotice.targetDayId &&
        activity.version === moveNotice.version &&
        activity.lastModifiedAt === moveNotice.timestamp,
    )
      ? moveNotice
      : null

  useEffect(() => {
    if (confirmedMove?.restoreFocus) {
      document.getElementById(`activity-${confirmedMove.activityId}`)?.focus()
    }
  }, [confirmedMove])

  function clearFilters() {
    setSearchQuery('')
    setSelectedTag('All')
  }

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

  function moveActivity(
    activityId,
    targetDayId,
    beforeActivityId,
    restoreFocus = false,
  ) {
    const sourceIndex = activities.findIndex(
      (activity) => activity.id === activityId,
    )
    const activity = activities[sourceIndex]
    const destination = activeDays.find((day) => day.id === targetDayId)
    if (!activity || !destination) {
      return
    }

    const timestamp = new Date().toISOString()
    const beforeIndex = activities.findIndex(
      (item) => item.id === beforeActivityId,
    )
    const direction =
      beforeActivityId === null || beforeIndex > sourceIndex ? 'down' : 'up'
    const message =
      activity.dayId === targetDayId
        ? `${activity.title} moved ${direction}.`
        : `${activity.title} moved to ${destination.title}.`

    setMoveNotice({
      activityId,
      targetDayId,
      version: activity.version + 1,
      timestamp,
      message,
      restoreFocus,
    })
    dispatch({
      type: 'MOVE_ACTIVITY',
      payload: { activityId, targetDayId, beforeActivityId, timestamp },
    })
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
          searchQuery={searchQuery}
          selectedTag={selectedTag}
          onSearchChange={setSearchQuery}
          onTagChange={setSelectedTag}
          onClearFilters={clearFilters}
          matchingCount={visibleActivities.length}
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
          visibleActivities={visibleActivities}
          hasFilters={hasFilters}
          onRenameDay={renameDay}
          onArchiveDay={archiveDay}
          onAddActivity={addActivity}
          onUpdateActivity={updateActivity}
          onDeleteActivity={deleteActivity}
          onMoveActivity={moveActivity}
        />
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {confirmedMove && (
            <span key={`${confirmedMove.activityId}-${confirmedMove.version}`}>
              {confirmedMove.message}
            </span>
          )}
        </p>
      </main>
    </div>
  )
}
