const sampleTimestamp = '2026-12-12T00:00:00.000Z'

const days = [
  {
    id: '4e71d1dc-d183-4fd1-91d3-74a93de51de2',
    title: 'Unscheduled Ideas',
    archived: false,
    isUnscheduled: true,
    version: 1,
    lastModifiedAt: sampleTimestamp,
  },
  {
    id: '593f8b9d-a804-4d34-a391-31b0b407fa97',
    title: 'Day 1: Arrival',
    archived: false,
    isUnscheduled: false,
    version: 1,
    lastModifiedAt: sampleTimestamp,
  },
  {
    id: '76a298cc-2026-4456-a9fc-f836ab237125',
    title: 'Day 2: Exploring',
    archived: false,
    isUnscheduled: false,
    version: 1,
    lastModifiedAt: sampleTimestamp,
  },
]

const activities = [
  {
    id: '02bbe5b1-86bb-4098-95e6-e137db806ec3',
    dayId: days[0].id,
    title: 'Local market visit',
    notes: 'Browse the stalls at Khan el-Khalili.',
    duration: 75,
    cost: 300,
    tags: ['Sightseeing'],
    version: 1,
    lastModifiedAt: sampleTimestamp,
  },
  {
    id: 'ec1ef836-ab92-49b8-b2bc-d037dc2225b1',
    dayId: days[0].id,
    title: 'Coffee break',
    notes: 'Try Turkish coffee at a downtown cafe.',
    duration: 30,
    cost: 150,
    tags: ['Food'],
    version: 1,
    lastModifiedAt: sampleTimestamp,
  },
  {
    id: '0f754c0b-1802-47a5-b4ec-d32bacf72d26',
    dayId: days[1].id,
    title: 'Airport transfer',
    notes: 'Take a taxi from Cairo Airport to the hotel.',
    duration: 60,
    cost: 650,
    tags: ['Transit'],
    version: 1,
    lastModifiedAt: sampleTimestamp,
  },
  {
    id: '5519df3f-d60f-4ecd-8509-102ce661b3ce',
    dayId: days[1].id,
    title: 'Hotel check-in',
    notes: 'Check in and leave luggage at the hotel.',
    duration: 30,
    cost: 2400,
    tags: ['Hotel'],
    version: 1,
    lastModifiedAt: sampleTimestamp,
  },
  {
    id: '3f4cf822-e22a-49ad-b89c-7bf8dbb923fb',
    dayId: days[2].id,
    title: 'Visit Pyramids',
    notes: 'Explore the Giza Plateau and see the Sphinx.',
    duration: 180,
    cost: 700,
    tags: ['Sightseeing'],
    version: 1,
    lastModifiedAt: sampleTimestamp,
  },
  {
    id: 'ffb39a95-48af-481c-bf0d-b96979980857',
    dayId: days[2].id,
    title: 'Lunch',
    notes: 'Stop for koshari after the pyramid visit.',
    duration: 60,
    cost: 250,
    tags: ['Food'],
    version: 1,
    lastModifiedAt: sampleTimestamp,
  },
]

export const initialState = {
  trip: { title: 'Cairo Weekend', budget: 6000 },
  days,
  activities,
}

export function tripReducer(state, action) {
  switch (action.type) {
    case 'SET_BUDGET': {
      const budget = action.payload

      if (
        !Number.isFinite(budget) ||
        budget < 0 ||
        budget === state.trip.budget
      ) {
        return state
      }

      return { ...state, trip: { ...state.trip, budget } }
    }
    case 'ADD_DAY':
      return { ...state, days: [...state.days, action.payload] }

    case 'RENAME_DAY': {
      const { id, title, lastModifiedAt } = action.payload
      const day = state.days.find((day) => day.id === id)

      if (!day || day.title === title) {
        return state
      }

      const updatedDay = {
        ...day,
        title,
        version: day.version + 1,
        lastModifiedAt,
      }
      return {
        ...state,
        days: state.days.map((day) => (day.id === id ? updatedDay : day)),
      }
    }

    case 'ARCHIVE_DAY': {
      const { id, lastModifiedAt } = action.payload
      const day = state.days.find((day) => day.id === id)

      if (!day || day.archived || day.isUnscheduled) {
        return state
      }

      const updatedDay = {
        ...day,
        archived: true,
        version: day.version + 1,
        lastModifiedAt,
      }
      return {
        ...state,
        days: state.days.map((day) => (day.id === id ? updatedDay : day)),
      }
    }

    case 'ADD_ACTIVITY': {
      const activity = action.payload
      const day = state.days.find((day) => day.id === activity.dayId)

      if (
        !day ||
        day.archived ||
        state.activities.some((item) => item.id === activity.id)
      ) {
        return state
      }

      return { ...state, activities: [...state.activities, activity] }
    }

    case 'UPDATE_ACTIVITY': {
      const { id, title, notes, duration, cost, tags, lastModifiedAt } =
        action.payload
      const activity = state.activities.find((activity) => activity.id === id)

      if (!activity) {
        return state
      }

      const sameTags =
        tags.length === activity.tags.length &&
        tags.every((tag) => activity.tags.includes(tag))
      if (
        title === activity.title &&
        notes === activity.notes &&
        duration === activity.duration &&
        cost === activity.cost &&
        sameTags
      ) {
        return state
      }

      const updatedActivity = {
        ...activity,
        title,
        notes,
        duration,
        cost,
        tags,
        version: activity.version + 1,
        lastModifiedAt,
      }
      return {
        ...state,
        activities: state.activities.map((activity) =>
          activity.id === id ? updatedActivity : activity,
        ),
      }
    }

    case 'DELETE_ACTIVITY': {
      const { id } = action.payload
      const activities = state.activities.filter(
        (activity) => activity.id !== id,
      )
      return activities.length === state.activities.length
        ? state
        : { ...state, activities }
    }

    case 'MOVE_ACTIVITY': {
      const { activityId, targetDayId, beforeActivityId, timestamp } =
        action.payload
      const sourceIndex = state.activities.findIndex(
        (activity) => activity.id === activityId,
      )
      const activity = state.activities[sourceIndex]
      const destination = state.days.find((day) => day.id === targetDayId)

      if (
        !activity ||
        !destination ||
        destination.archived ||
        beforeActivityId === activityId
      ) {
        return state
      }

      if (
        beforeActivityId !== null &&
        !state.activities.some(
          (item) => item.id === beforeActivityId && item.dayId === targetDayId,
        )
      ) {
        return state
      }

      if (activity.dayId === targetDayId) {
        const nextActivity = state.activities
          .slice(sourceIndex + 1)
          .find((item) => item.dayId === targetDayId)
        if ((nextActivity?.id ?? null) === beforeActivityId) {
          return state
        }
      }

      const reordered = state.activities.filter(
        (item) => item.id !== activityId,
      )
      let insertAt
      if (beforeActivityId === null) {
        const lastInDay = reordered.findLastIndex(
          (item) => item.dayId === targetDayId,
        )
        insertAt = lastInDay === -1 ? reordered.length : lastInDay + 1
      } else {
        insertAt = reordered.findIndex((item) => item.id === beforeActivityId)
      }

      // Only the new array is changed in place.
      reordered.splice(insertAt, 0, {
        ...activity,
        dayId: targetDayId,
        version: activity.version + 1,
        lastModifiedAt: timestamp,
      })

      return {
        ...state,
        activities: reordered,
        days: state.days.map((day) =>
          day.id === activity.dayId || day.id === targetDayId
            ? { ...day, version: day.version + 1, lastModifiedAt: timestamp }
            : day,
        ),
      }
    }

    default:
      return state
  }
}

export const historyLimit = 20

export const initialHistory = { past: [], present: initialState, future: [] }

export function tripHistoryReducer(history, action) {
  if (action.type === 'HYDRATE') {
    if (history !== null) {
      return history
    }

    const { past, present, future } = action.payload
    return {
      past: past.slice(-historyLimit),
      present,
      future: future.slice(-historyLimit),
    }
  }

  const { past, present, future } = history

  switch (action.type) {
    case 'UNDO':
      if (past.length === 0) {
        return history
      }

      return {
        past: past.slice(0, -1),
        present: past.at(-1),
        future: [...future, present],
      }

    case 'REDO':
      if (future.length === 0) {
        return history
      }

      return {
        past: [...past, present].slice(-historyLimit),
        present: future.at(-1),
        future: future.slice(0, -1),
      }

    default: {
      const updatedTrip = tripReducer(present, action)
      if (updatedTrip === present) {
        return history
      }

      return {
        past: [...past, present].slice(-historyLimit),
        present: updatedTrip,
        future: [],
      }
    }
  }
}
