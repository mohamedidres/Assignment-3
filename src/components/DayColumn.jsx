import { useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import {
  formatDuration,
  formatMoney,
  totalActivityCost,
  totalActivityDuration,
} from '../utils/helpers.js'
import ActivityCard from './ActivityCard.jsx'
import ActivityDetailModal from './ActivityDetailModal.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import InlineEditor from './InlineEditor.jsx'

export default function DayColumn({
  title,
  currency,
  activities,
  visibleActivities,
  isUnscheduled,
  onRename,
  onArchive,
  onAddActivity,
  onUpdateActivity,
  onDeleteActivity,
}) {
  const [isArchiveDialogOpen, setIsArchiveDialogOpen] = useState(false)
  const [activityDialog, setActivityDialog] = useState(null)
  const addActivityButtonRef = useRef(null)
  const restoreActivityFocus = useRef(false)
  const selectedActivity = activities.find(
    (activity) => activity.id === activityDialog?.activityId,
  )

  const { totalDuration, totalCost } = useMemo(
    () => ({
      totalDuration: totalActivityDuration(activities),
      totalCost: totalActivityCost(activities),
    }),
    [activities],
  )

  useEffect(() => {
    if (!activityDialog && restoreActivityFocus.current) {
      restoreActivityFocus.current = false
      if (document.activeElement === document.body) {
        addActivityButtonRef.current.focus()
      }
    }
  }, [activityDialog])

  function openActivityDialog(mode, activityId) {
    setActivityDialog({ mode, activityId })
  }

  function closeActivityDialog() {
    restoreActivityFocus.current = true
    setActivityDialog(null)
  }

  function saveActivity(fields) {
    if (activityDialog.mode === 'add') {
      onAddActivity(fields)
    } else {
      onUpdateActivity(activityDialog.activityId, fields)
    }
    closeActivityDialog()
  }

  function deleteSelectedActivity() {
    addActivityButtonRef.current.focus()
    onDeleteActivity(activityDialog.activityId)
    closeActivityDialog()
  }

  return (
    <section
      aria-label={title}
      className="min-w-[min(100%,18rem)] flex-1 space-y-3 rounded-md border border-slate-200 bg-slate-100 p-3"
    >
      <header className="space-y-2">
        <InlineEditor title={title} onSave={onRename} />
        <div>
          <p className="text-sm text-slate-600">
            {formatDuration(totalDuration)} <span aria-hidden="true">·</span>{' '}
            {formatMoney(totalCost, currency)}
          </p>
          <div role="status" aria-live="polite" aria-atomic="true">
            {!isUnscheduled && totalDuration > 720 && (
              <p className="mt-2 w-fit rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-sm font-medium text-amber-950">
                Overpacked Day
              </p>
            )}
          </div>
        </div>
        {!isUnscheduled && (
          <button
            type="button"
            onClick={(event) => {
              event.currentTarget.focus()
              setIsArchiveDialogOpen(true)
            }}
            aria-label={`Archive ${title}`}
            className="rounded-sm text-sm font-medium text-teal-800 hover:underline"
          >
            Archive
          </button>
        )}
      </header>

      {visibleActivities.map((activity) => (
        <ActivityCard
          key={activity.id}
          activity={activity}
          currency={currency}
          onOpen={openActivityDialog}
        />
      ))}
      {visibleActivities.length === 0 && (
        <p className="rounded-md border border-dashed border-slate-300 p-3 text-sm text-slate-600">
          {activities.length === 0
            ? 'No activities yet. Add an activity to get started.'
            : 'No activities match your filters.'}
        </p>
      )}

      <button
        type="button"
        ref={addActivityButtonRef}
        onClick={(event) => {
          event.currentTarget.focus()
          openActivityDialog('add')
        }}
        aria-label={`Add Activity to ${title}`}
        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-teal-800"
      >
        Add Activity
      </button>
      {activityDialog?.mode === 'delete' && selectedActivity && (
        <ConfirmDialog
          title="Delete activity?"
          message={`"${selectedActivity.title}" will be permanently deleted from this trip.`}
          confirmLabel="Delete activity"
          onConfirm={deleteSelectedActivity}
          onCancel={closeActivityDialog}
        />
      )}
      {activityDialog &&
        activityDialog.mode !== 'delete' &&
        (activityDialog.mode === 'add' || selectedActivity) && (
          <ActivityDetailModal
            key={`${activityDialog.mode}-${activityDialog.activityId ?? 'new'}`}
            mode={activityDialog.mode}
            activity={selectedActivity}
            dayTitle={title}
            currency={currency}
            onSave={saveActivity}
            onClose={closeActivityDialog}
          />
        )}
      {isArchiveDialogOpen && (
        <ConfirmDialog
          title="Archive day?"
          message={`"${title}" and its activities will be hidden from the active itinerary. They will remain in the trip data.`}
          confirmLabel="Archive day"
          onConfirm={() => {
            setIsArchiveDialogOpen(false)
            onArchive()
          }}
          onCancel={() => setIsArchiveDialogOpen(false)}
        />
      )}
    </section>
  )
}

DayColumn.propTypes = {
  title: PropTypes.string.isRequired,
  currency: PropTypes.oneOf(['EGP', 'USD', 'EUR']).isRequired,
  isUnscheduled: PropTypes.bool.isRequired,
  onRename: PropTypes.func.isRequired,
  onArchive: PropTypes.func.isRequired,
  onAddActivity: PropTypes.func.isRequired,
  onUpdateActivity: PropTypes.func.isRequired,
  onDeleteActivity: PropTypes.func.isRequired,
  visibleActivities: PropTypes.arrayOf(
    PropTypes.shape({ id: PropTypes.string.isRequired }),
  ).isRequired,
  activities: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      duration: PropTypes.number.isRequired,
      cost: PropTypes.number.isRequired,
    }),
  ).isRequired,
}
