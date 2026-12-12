import { useRef, useState } from 'react'
import PropTypes from 'prop-types'
import ActivityCard from './ActivityCard.jsx'
import ActivityDetailModal from './ActivityDetailModal.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import InlineEditor from './InlineEditor.jsx'

export default function DayColumn({
  title,
  activities,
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
  const selectedActivity = activities.find(
    (activity) => activity.id === activityDialog?.activityId,
  )

  const totalDuration = activities.reduce(
    (sum, activity) => sum + activity.duration,
    0,
  )
  const totalCost = activities.reduce((sum, activity) => sum + activity.cost, 0)

  function openActivityDialog(mode, activityId) {
    setActivityDialog({ mode, activityId })
  }

  function closeActivityDialog() {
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
        <p className="text-sm text-slate-600">
          {totalDuration} min <span aria-hidden="true">·</span>{' '}
          {totalCost.toLocaleString('en-EG')} L.E.
        </p>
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

      {activities.map((activity) => (
        <ActivityCard
          key={activity.id}
          activity={activity}
          onOpen={openActivityDialog}
        />
      ))}
      {activities.length === 0 && (
        <p className="rounded-md border border-dashed border-slate-300 p-3 text-sm text-slate-600">
          No activities yet.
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
  isUnscheduled: PropTypes.bool.isRequired,
  onRename: PropTypes.func.isRequired,
  onArchive: PropTypes.func.isRequired,
  onAddActivity: PropTypes.func.isRequired,
  onUpdateActivity: PropTypes.func.isRequired,
  onDeleteActivity: PropTypes.func.isRequired,
  activities: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      duration: PropTypes.number.isRequired,
      cost: PropTypes.number.isRequired,
    }),
  ).isRequired,
}
