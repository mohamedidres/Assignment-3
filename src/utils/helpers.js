const poundsPerUnit = { EGP: 1, USD: 50, EUR: 55 }
const moneyFormatter = new Intl.NumberFormat('en-EG', {
  maximumFractionDigits: 2,
})

export function totalActivityDuration(activities) {
  return activities.reduce((total, activity) => total + activity.duration, 0)
}

export function totalActivityCost(activities) {
  return activities.reduce((total, activity) => total + activity.cost, 0)
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (hours === 0) {
    return `${remainingMinutes}m`
  }

  return remainingMinutes === 0 ? `${hours}h` : `${hours}h ${remainingMinutes}m`
}

export function convertFromPounds(amount, currency) {
  return amount / poundsPerUnit[currency]
}

export function formatMoney(amount, currency) {
  const convertedAmount = convertFromPounds(amount, currency)
  if (!Number.isFinite(convertedAmount)) {
    return 'Amount out of range'
  }

  const label = currency === 'EGP' ? 'L.E.' : currency
  return `${moneyFormatter.format(convertedAmount)} ${label}`
}

export function filterActivities(activities, searchQuery, selectedTag) {
  const query = searchQuery.trim().toLowerCase()

  return activities.filter((activity) => {
    const matchesSearch =
      activity.title.toLowerCase().includes(query) ||
      activity.notes.toLowerCase().includes(query)
    const matchesTag =
      selectedTag === 'All' || activity.tags.includes(selectedTag)

    return matchesSearch && matchesTag
  })
}
