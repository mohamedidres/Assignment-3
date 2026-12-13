import { isTripHistory } from '../services/storage.js'
import { mergeEntity, mutationTarget, readEntity } from './conflicts.js'
import {
  historyLimit,
  initialHistory,
  tripHistoryReducer,
} from './tripReducer.js'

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
  const target = mutationTarget(action)
  mutation = {
    ...mutation,
    baseVersion: readEntity(history.present, target)?.version ?? 0,
  }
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

  if (mutation.resolution && mutation.resolution.target.kind !== 'history') {
    const { target, draft, beforeActivityId } = mutation.resolution
    const updated = mergeEntity(
      present,
      target,
      draft,
      mutation.timestamp,
      beforeActivityId,
    )
    if (updated === present) {
      return history
    }
    return {
      past: [...history.past, present].slice(-historyLimit),
      present: { ...updated, snapshotId: mutation.id },
      future: [],
    }
  }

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
    // A damaged conflict must not block the board or discard queued edits.
    const { conflict, pendingMutations } = saved
    if (
      conflict &&
      (!pendingMutations.length ||
        conflict.id !== pendingMutations[0].id ||
        !conflict.target?.kind ||
        !isTripHistory(conflict.server?.history) ||
        !Number.isInteger(conflict.server.revision) ||
        !Array.isArray(conflict.localDays) ||
        (conflict.target.kind === 'activity' &&
          conflict.draft &&
          !Array.isArray(conflict.draft.tags)))
    ) {
      return { ...saved, conflict: null }
    }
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

function replayPending(confirmed, pending) {
  let history = confirmed
  const pendingMutations = []
  for (const mutation of pending) {
    const updated = applyTripMutation(history, mutation)
    // Operations depending on a rejected entity or history entry no longer apply.
    if (updated !== history) {
      pendingMutations.push(mutation)
      history = updated
    }
  }
  return { ...history, pendingMutations }
}

export function syncReducer(state, event) {
  switch (event.type) {
    case 'RESET_TRIP':
      return state.pendingMutations.length || state.conflict
        ? state
        : event.payload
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

    case 'SYNC_CONFLICT': {
      const { id, server, target } = event.payload
      const mutation = state.pendingMutations[0]
      if (mutation?.id !== id) {
        return state
      }

      const local = applyTripMutation(state.confirmed, mutation).present
      const draft = mutation.resolution
        ? mutation.resolution.draft
        : readEntity(local, target)
      const index = local.activities.findIndex(
        (activity) => activity.id === target.id,
      )
      const beforeActivityId =
        target.kind === 'activity' && draft && index >= 0
          ? (local.activities
              .slice(index + 1)
              .find((activity) => activity.dayId === draft.dayId)?.id ?? null)
          : undefined
      return {
        ...state,
        conflict: {
          id,
          target,
          server,
          draft,
          beforeActivityId: mutation.resolution
            ? mutation.resolution.beforeActivityId
            : beforeActivityId,
          localDays: local.days,
          resolving: false,
        },
      }
    }

    case 'KEEP_LOCAL': {
      const conflict = state.conflict
      if (!conflict || conflict.resolving) {
        return state
      }

      const { target, draft, beforeActivityId, server } = conflict
      const mutation = {
        ...state.pendingMutations[0],
        timestamp: event.payload,
        resolution: { target, draft, beforeActivityId },
        baseVersion: readEntity(server.history.present, target)?.version ?? 0,
      }
      if (target.kind === 'history') {
        mutation.fromSnapshotId = server.history.present.snapshotId
      }

      // Retain the resolution request itself even if the server must reject it.
      const resolved = applyTripMutation(server.history, mutation)
      const following = replayPending(resolved, state.pendingMutations.slice(1))
      return {
        ...following,
        confirmed: server.history,
        revision: server.revision,
        pendingMutations: [mutation, ...state.pendingMutations.slice(1)],
        conflict: { ...conflict, resolving: true },
      }
    }

    case 'RESOLUTION_FAILED':
      return { ...state, conflict: { ...state.conflict, resolving: false } }

    case 'ACCEPT_SERVER':
    case 'ACK_MUTATION':
    case 'REJECT_MUTATION': {
      const { id, server } = event.payload
      if (state.pendingMutations[0]?.id !== id) {
        return state
      }

      const confirmed = server?.history ?? state.confirmed
      const next = replayPending(confirmed, state.pendingMutations.slice(1))
      // Network JSON loses object identity. Reuse equal entities after replay.
      const present = { ...next.present }
      for (const key of ['days', 'activities']) {
        const previous = state.present[key]
        const byId = new Map(previous.map((item) => [item.id, item]))
        const items = present[key].map((item) => {
          const old = byId.get(item.id)
          return old === item || JSON.stringify(old) === JSON.stringify(item)
            ? old
            : item
        })
        present[key] = sameList(previous, items) ? previous : items
      }
      return {
        ...next,
        present,
        confirmed,
        revision: server?.revision ?? state.revision,
        conflict: null,
      }
    }

    default:
      return state
  }
}
