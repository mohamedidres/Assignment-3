const templates = [
  ['Metro ride', 'Transit', 'Buy a ticket at the station.', 20, 15],
  ['Koshari lunch', 'Food', 'Try the house hot sauce.', 45, 90],
  [
    'Guided walking tour',
    'Sightseeing',
    'Meet the guide at the square.',
    90,
    300,
  ],
  [
    'Hotel check-in',
    'Hotel',
    'Confirm the room and breakfast booking.',
    25,
    1600,
  ],
  ['Taxi transfer', 'Transit', 'Meet the driver outside the lobby.', 30, 140],
  ['Mint tea break', 'Food', 'Find a shaded terrace.', 20, 45],
  ['Photography walk', 'Sightseeing', 'Bring the wide-angle lens.', 60, 0],
  ['Luggage pickup', 'Hotel', 'Bring the baggage claim ticket.', 10, 20],
]
const areas = [
  'Zamalek',
  'Downtown',
  'Giza',
  'Dokki',
  'Maadi',
  'Heliopolis',
  'Garden City',
  'Old Cairo',
  'Gezira',
  'Agouza',
  'Mohandessin',
  'Nasr City',
  'Manial',
]
export function createPerformanceTrip() {
  const lastModifiedAt = new Date().toISOString()
  const days = []
  const activities = []
  for (let i = 0; i < 5; i++) {
    days.push({
      id: crypto.randomUUID(),
      title: i ? 'Day ' + i : 'Unscheduled Ideas',
      isUnscheduled: i === 0,
      archived: false,
      version: 1,
      lastModifiedAt,
    })
  }
  for (let i = 0; i < 520; i++) {
    const [name, category, notes, duration, cost] =
      templates[i % templates.length]
    const area = areas[Math.floor(i / 8) % areas.length]
    activities.push({
      id: crypto.randomUUID(),
      dayId: days[Math.floor(i / 104)].id,
      title: name + ' in ' + area,
      notes,
      duration: duration + (i % 3) * 5,
      cost: cost + (i % 7) * 5,
      tags: [category],
      version: 1,
      lastModifiedAt,
    })
  }
  return { trip: { title: 'Cairo Explorer', budget: 100000 }, days, activities }
}
