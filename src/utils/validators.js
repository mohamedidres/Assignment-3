export function validateDayTitle(value) {
  const title = value.trim()
  return { title, error: title ? '' : 'Enter a day title.' }
}

export const activityCategories = ['Transit', 'Food', 'Sightseeing', 'Hotel']

export function validateActivity(draft) {
  const title = typeof draft.title === 'string' ? draft.title.trim() : ''
  const notes = typeof draft.notes === 'string' ? draft.notes.trim() : ''
  const duration =
    typeof draft.duration === 'string' && draft.duration.trim()
      ? Number(draft.duration)
      : draft.duration
  const cost =
    typeof draft.cost === 'string' && draft.cost.trim()
      ? Number(draft.cost)
      : draft.cost
  const errors = {}

  if (!title) {
    errors.title = 'Enter an activity title.'
  }
  if (draft.notes != null && typeof draft.notes !== 'string') {
    errors.notes = 'Enter notes as text.'
  }
  if (!Number.isInteger(duration) || duration <= 0) {
    errors.duration = 'Enter a positive duration in whole minutes.'
  }
  if (!Number.isFinite(cost) || cost < 0) {
    errors.cost = 'Enter a cost of 0 or more in Egyptian pounds.'
  }
  if (
    !Array.isArray(draft.tags) ||
    !draft.tags.every((tag) => activityCategories.includes(tag))
  ) {
    errors.tags = 'Choose categories from the available options.'
  }

  if (Object.keys(errors).length > 0) {
    return { errors, fields: null }
  }

  return {
    errors,
    fields: { title, notes, duration, cost, tags: [...new Set(draft.tags)] },
  }
}
