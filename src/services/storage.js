const storageKey = 'smart-trip-planner:state'

function hasMetadata(item) {
  return (
    item &&
    typeof item.id === 'string' &&
    Number.isInteger(item.version) &&
    item.version > 0 &&
    typeof item.lastModifiedAt === 'string' &&
    Number.isFinite(Date.parse(item.lastModifiedAt))
  )
}

function isTripState(state) {
  if (
    typeof state?.trip?.title !== 'string' ||
    !Number.isFinite(state.trip.budget) ||
    state.trip.budget < 0 ||
    !Array.isArray(state.days) ||
    !Array.isArray(state.activities)
  ) {
    return false
  }

  const validDays = state.days.every(
    (day) =>
      hasMetadata(day) &&
      typeof day.title === 'string' &&
      typeof day.archived === 'boolean' &&
      typeof day.isUnscheduled === 'boolean',
  )
  const dayIds = new Set(state.days.map((day) => day?.id))
  const validActivities = state.activities.every(
    (activity) =>
      hasMetadata(activity) &&
      dayIds.has(activity.dayId) &&
      typeof activity.title === 'string' &&
      typeof activity.notes === 'string' &&
      Number.isInteger(activity.duration) &&
      activity.duration > 0 &&
      Number.isFinite(activity.cost) &&
      activity.cost >= 0 &&
      Array.isArray(activity.tags) &&
      activity.tags.every((tag) => typeof tag === 'string'),
  )

  return (
    validDays &&
    validActivities &&
    dayIds.size === state.days.length &&
    new Set(state.activities.map((activity) => activity.id)).size ===
      state.activities.length
  )
}

export function isTripHistory(history) {
  return (
    isTripState(history?.present) &&
    Array.isArray(history.past) &&
    history.past.every(isTripState) &&
    Array.isArray(history.future) &&
    history.future.every(isTripState)
  )
}

export function loadTripData() {
  try {
    const saved = readStored(storageKey)
    return isTripHistory(saved) ? saved : null
  } catch {
    return null
  }
}

export function saveTripData(history) {
  try {
    writeStored(storageKey, history)
    return true
  } catch {
    return false
  }
}

export const serverKey = 'smart-trip-planner:mock-server'
export function saveReset(next) {
  try {
    const old = localStorage.getItem(serverKey)
    localStorage.removeItem(serverKey)
    if (saveTripData(next)) return true // Revision zero supplies the new baseline on first sync.
    if (old !== null) localStorage.setItem(serverKey, old)
  } catch {
    return false
  }
  return false
}
// Large histories repeat hundreds of unchanged records per snapshot.
export function writeStored(key, data) {
  if ((data.present ?? data.history.present).activities.length < 100) {
    localStorage.setItem(key, JSON.stringify(data))
    return
  }
  const records = []
  const indexes = new Map()
  const packed = JSON.stringify(data, (name, value) => {
    if (name !== 'activities') return value
    return value.map((item) => {
      const signature = JSON.stringify(item)
      if (!indexes.has(signature)) {
        indexes.set(signature, records.length)
        records.push(item)
      }
      return indexes.get(signature)
    })
  })
  localStorage.setItem(key, JSON.stringify({ records, packed }))
}
export function readStored(key) {
  const saved = JSON.parse(localStorage.getItem(key))
  if (!saved?.packed) return saved
  return JSON.parse(saved.packed, (name, value) =>
    name === 'activities' ? value.map((index) => saved.records[index]) : value,
  )
}
