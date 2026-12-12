import { tripReducer } from './tripReducer.js'

export function mutationTarget(action) {
  switch (action.type) {
    case 'ADD_ACTIVITY':
    case 'UPDATE_ACTIVITY':
    case 'DELETE_ACTIVITY':
      return { kind: 'activity', id: action.payload.id }
    case 'MOVE_ACTIVITY':
      return { kind: 'activity', id: action.payload.activityId }
    case 'ADD_DAY':
    case 'RENAME_DAY':
    case 'ARCHIVE_DAY':
      return { kind: 'day', id: action.payload.id }
    case 'SET_BUDGET':
      return { kind: 'budget' }
    default:
      return { kind: 'history' }
  }
}

export function readEntity(snapshot, target) {
  if (target.kind === 'activity') {
    return (
      snapshot.activities.find((activity) => activity.id === target.id) ?? null
    )
  }
  if (target.kind === 'day') {
    return snapshot.days.find((day) => day.id === target.id) ?? null
  }
  if (target.kind === 'history') {
    return {
      ...snapshot.trip,
      dayCount: snapshot.days.filter((day) => !day.archived).length,
      activityCount: snapshot.activities.length,
    }
  }
  return snapshot.trip
}

export function writeWins(incomingTimestamp, serverTimestamp) {
  const incoming = Date.parse(incomingTimestamp)
  const current = Date.parse(serverTimestamp)
  // The server wins ties and keeps its data when the incoming timestamp is invalid.
  return (
    Number.isFinite(incoming) &&
    (!Number.isFinite(current) || incoming > current)
  )
}

export function mergeEntity(
  snapshot,
  target,
  draft,
  timestamp,
  beforeActivityId,
) {
  if (target.kind === 'budget') {
    return tripReducer(snapshot, { type: 'SET_BUDGET', payload: draft.budget })
  }
  if (target.kind === 'history') {
    return { ...snapshot, trip: { ...snapshot.trip, title: draft.title } }
  }

  const previous = readEntity(snapshot, target)
  if (!draft) {
    return target.kind === 'activity'
      ? tripReducer(snapshot, {
          type: 'DELETE_ACTIVITY',
          payload: { id: target.id },
        })
      : snapshot
  }

  const updated = {
    ...draft,
    id: target.id,
    version: Math.max(previous?.version ?? 0, draft.version) + 1,
    lastModifiedAt: timestamp,
  }

  if (target.kind === 'day') {
    return {
      ...snapshot,
      days: previous
        ? snapshot.days.map((day) => (day.id === target.id ? updated : day))
        : [...snapshot.days, updated],
    }
  }

  if (!snapshot.days.some((day) => day.id === draft.dayId && !day.archived)) {
    return snapshot
  }

  let positioned = previous
    ? snapshot
    : tripReducer(snapshot, { type: 'ADD_ACTIVITY', payload: updated })
  if (previous?.dayId !== draft.dayId || beforeActivityId !== undefined) {
    const before = positioned.activities.find(
      (activity) =>
        activity.id === beforeActivityId && activity.dayId === draft.dayId,
    )
    positioned = tripReducer(positioned, {
      type: 'MOVE_ACTIVITY',
      payload: {
        activityId: target.id,
        targetDayId: draft.dayId,
        beforeActivityId: before?.id ?? null,
        timestamp,
      },
    })
  }

  return {
    ...positioned,
    activities: positioned.activities.map((activity) =>
      activity.id === target.id ? updated : activity,
    ),
  }
}

export function simulateRemoteChange(history, mutation, target, timestamp) {
  const previous = readEntity(history.present, target)
  if (
    !previous &&
    mutation.action.type !== 'ADD_ACTIVITY' &&
    mutation.action.type !== 'ADD_DAY'
  ) {
    return history
  }

  let draft = previous
  if (target.kind === 'activity') {
    const activity = previous ?? mutation.action.payload
    const otherDay = history.present.days.find(
      (day) => !day.archived && day.id !== activity.dayId,
    )
    draft = {
      ...activity,
      title: `${activity.title} (server)`,
      notes: 'Updated independently on the mock server.',
      duration: Number.isSafeInteger(activity.duration + 15)
        ? activity.duration + 15
        : 45,
      cost: Math.min(activity.cost + 50, Number.MAX_SAFE_INTEGER),
      tags: activity.tags.includes('Food') ? ['Sightseeing'] : ['Food'],
      dayId: otherDay?.id ?? activity.dayId,
      version: previous?.version ?? 0,
    }
  } else if (target.kind === 'day') {
    const day = previous ?? mutation.action.payload
    draft = {
      ...day,
      title: `${day.title} (server)`,
      version: previous?.version ?? 0,
    }
  } else if (target.kind === 'budget') {
    draft = {
      ...previous,
      budget: Math.min(previous.budget + 500, Number.MAX_SAFE_INTEGER),
    }
  } else {
    draft = { ...previous, title: `${previous.title} (server)` }
  }

  // Overlay this remote edit on saved snapshots too, so unrelated Undo operations keep it.
  function applyRemote(snapshot) {
    return mergeEntity(snapshot, target, draft, timestamp)
  }

  return {
    past: history.past.map(applyRemote),
    present: applyRemote(history.present),
    future: history.future.map(applyRemote),
  }
}
