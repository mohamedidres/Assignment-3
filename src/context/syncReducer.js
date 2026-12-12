import { isTripHistory } from '../services/storage.js'
import { initialHistory, tripHistoryReducer } from './tripReducer.js'

const editableFields = ['title', 'notes', 'duration', 'cost', 'tags']

function sameList(first, second) {
  return (
    first.length === second.length &&
    first.every((value, index) => value === second[index])
  )
}

function activityOrders(activities) {
  const orders = new Map()
  for (const activity of activities) {
    if (!orders.has(activity.dayId)) {
      orders.set(activity.dayId, [])
    }
    orders.get(activity.dayId).push(activity.id)
  }
  return orders
}

function refreshRestoredMetadata(current, restored, timestamp) {
  const currentOrders = activityOrders(current.activities)
  const restoredOrders = activityOrders(restored.activities)
  const currentDays = new Map(current.days.map((day) => [day.id, day]))
  const currentActivities = new Map(
    current.activities.map((activity) => [activity.id, activity]),
  )

  const days = restored.days.map((day) => {
    const previous = currentDays.get(day.id)
    if (
      previous &&
      previous.title === day.title &&
      previous.archived === day.archived &&
      previous.isUnscheduled === day.isUnscheduled &&
      sameList(
        currentOrders.get(day.id) ?? [],
        restoredOrders.get(day.id) ?? [],
      )
    ) {
      return previous
    }
    return {
      ...day,
      version: Math.max(previous?.version ?? 0, day.version) + 1,
      lastModifiedAt: timestamp,
    }
  })

  const activities = restored.activities.map((activity) => {
    const previous = currentActivities.get(activity.id)
    if (
      previous &&
      previous.dayId === activity.dayId &&
      previous.title === activity.title &&
      previous.notes === activity.notes &&
      previous.duration === activity.duration &&
      previous.cost === activity.cost &&
      sameList(previous.tags, activity.tags) &&
      currentOrders.get(activity.dayId).indexOf(activity.id) ===
        restoredOrders.get(activity.dayId).indexOf(activity.id)
    ) {
      return previous
    }
    return {
      ...activity,
      version: Math.max(previous?.version ?? 0, activity.version) + 1,
      lastModifiedAt: timestamp,
    }
  })

  return { ...restored, days, activities }
}

function historyTarget(history, type) {
  return type === 'UNDO' ? history.past.at(-1) : history.future.at(-1)
}

function prepareMutation(history, mutation) {
  const { action } = mutation
  if (action.type === 'UNDO' || action.type === 'REDO') {
    return {
      ...mutation,
      fromSnapshotId: history.present.snapshotId,
      toSnapshotId: historyTarget(history, action.type)?.snapshotId,
    }
  }
  if (action.type === 'UPDATE_ACTIVITY') {
    const previous = history.present.activities.find(
      (activity) => activity.id === action.payload.id,
    )
    if (previous) {
      const { id, lastModifiedAt } = action.payload
      const payload = { id, lastModifiedAt }
      for (const field of editableFields) {
        const changed =
          field === 'tags'
            ? !sameList(
                [...previous.tags].sort(),
                [...action.payload.tags].sort(),
              )
            : action.payload[field] !== previous[field]
        if (changed) {
          payload[field] = action.payload[field]
        }
      }
      return { ...mutation, action: { type: action.type, payload } }
    }
  }
  return mutation
}

export function applyTripMutation(history, mutation) {
  let { action } = mutation
  const { present } = history

  if (action.type === 'UNDO' || action.type === 'REDO') {
    const target = historyTarget(history, action.type)
    if (
      !target ||
      present.snapshotId !== mutation.fromSnapshotId ||
      target.snapshotId !== mutation.toSnapshotId
    ) {
      return history
    }
    const updated = tripHistoryReducer(history, action)
    return {
      ...updated,
      present: refreshRestoredMetadata(
        present,
        updated.present,
        mutation.timestamp,
      ),
    }
  }

  if (
    action.type === 'UPDATE_ACTIVITY' ||
    action.type === 'DELETE_ACTIVITY' ||
    action.type === 'MOVE_ACTIVITY'
  ) {
    const activityId =
      action.type === 'MOVE_ACTIVITY'
        ? action.payload.activityId
        : action.payload.id
    const activity = present.activities.find((item) => item.id === activityId)
    if (
      !activity ||
      !present.days.some((day) => day.id === activity.dayId && !day.archived)
    ) {
      return history
    }
    if (action.type === 'UPDATE_ACTIVITY') {
      action = { ...action, payload: { ...activity, ...action.payload } }
    }
  }

  if (
    action.type === 'RENAME_DAY' &&
    !present.days.some((day) => day.id === action.payload.id && !day.archived)
  ) {
    return history
  }

  const updated = tripHistoryReducer(history, action)
  return updated === history
    ? history
    : { ...updated, present: { ...updated.present, snapshotId: mutation.id } }
}

function hydrateSync(saved) {
  if (
    isTripHistory(saved?.confirmed) &&
    Number.isInteger(saved.revision) &&
    saved.revision >= 0 &&
    Array.isArray(saved.pendingMutations) &&
    saved.pendingMutations.every(
      (item) =>
        typeof item?.id === 'string' &&
        typeof item.timestamp === 'string' &&
        typeof item.action?.type === 'string',
    )
  ) {
    return saved
  }

  const legacy = tripHistoryReducer(null, {
    type: 'HYDRATE',
    payload: saved ?? initialHistory,
  })
  // Phase 10 snapshots predate the IDs used to detect dependent Undo and Redo operations.
  const confirmed = {
    past: legacy.past.map((snapshot, index) => ({
      ...snapshot,
      snapshotId: `saved-past-${index}`,
    })),
    present: { ...legacy.present, snapshotId: 'saved-present' },
    future: legacy.future.map((snapshot, index) => ({
      ...snapshot,
      snapshotId: `saved-future-${index}`,
    })),
  }
  return { ...confirmed, confirmed, revision: 0, pendingMutations: [] }
}

export function syncReducer(state, event) {
  switch (event.type) {
    case 'HYDRATE_SYNC':
      return state ?? hydrateSync(event.payload)

    case 'QUEUE_MUTATION': {
      const history = {
        past: state.past,
        present: state.present,
        future: state.future,
      }
      const mutation = prepareMutation(history, event.payload)
      const updated = applyTripMutation(history, mutation)
      if (updated === history) {
        return state
      }
      return {
        ...state,
        ...updated,
        pendingMutations: [...state.pendingMutations, mutation],
      }
    }

    case 'ACK_MUTATION':
    case 'REJECT_MUTATION': {
      const { id, server } = event.payload
      if (state.pendingMutations[0]?.id !== id) {
        return state
      }

      const confirmed = server?.history ?? state.confirmed
      let history = confirmed
      const pendingMutations = []
      for (const mutation of state.pendingMutations.slice(1)) {
        const updated = applyTripMutation(history, mutation)
        // Drop dependent operations whose target or history entry disappeared during rollback.
        if (updated !== history) {
          pendingMutations.push(mutation)
          history = updated
        }
      }

      return {
        ...history,
        confirmed,
        revision: server?.revision ?? state.revision,
        pendingMutations,
      }
    }

    default:
      return state
  }
}
