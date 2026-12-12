import Header from './components/Header.jsx'
import ItineraryBoard from './components/ItineraryBoard.jsx'
import Toolbar from './components/Toolbar.jsx'

const days = [
  { id: '4e71d1dc-d183-4fd1-91d3-74a93de51de2', title: 'Unscheduled Ideas' },
  { id: '593f8b9d-a804-4d34-a391-31b0b407fa97', title: 'Day 1: Arrival' },
  { id: '76a298cc-2026-4456-a9fc-f836ab237125', title: 'Day 2: Exploring' },
]

const unscheduledDayId = days[0].id

const activities = [
  {
    id: '02bbe5b1-86bb-4098-95e6-e137db806ec3',
    dayId: unscheduledDayId,
    title: 'Local market visit',
    notes: 'Browse the stalls at Khan el-Khalili.',
    duration: 75,
    cost: 300,
    tags: ['Shopping', 'Sightseeing'],
  },
  {
    id: 'ec1ef836-ab92-49b8-b2bc-d037dc2225b1',
    dayId: unscheduledDayId,
    title: 'Coffee break',
    notes: 'Try Turkish coffee at a downtown cafe.',
    duration: 30,
    cost: 150,
    tags: ['Food'],
  },
  {
    id: '0f754c0b-1802-47a5-b4ec-d32bacf72d26',
    dayId: days[1].id,
    title: 'Airport transfer',
    notes: 'Take a taxi from Cairo Airport to the hotel.',
    duration: 60,
    cost: 650,
    tags: ['Transport'],
  },
  {
    id: '5519df3f-d60f-4ecd-8509-102ce661b3ce',
    dayId: days[1].id,
    title: 'Hotel check-in',
    notes: 'Check in and leave luggage at the hotel.',
    duration: 30,
    cost: 2400,
    tags: ['Stay'],
  },
  {
    id: '3f4cf822-e22a-49ad-b89c-7bf8dbb923fb',
    dayId: days[2].id,
    title: 'Visit Pyramids',
    notes: 'Explore the Giza Plateau and see the Sphinx.',
    duration: 180,
    cost: 700,
    tags: ['Sightseeing'],
  },
  {
    id: 'ffb39a95-48af-481c-bf0d-b96979980857',
    dayId: days[2].id,
    title: 'Lunch',
    notes: 'Stop for koshari after the pyramid visit.',
    duration: 60,
    cost: 250,
    tags: ['Food'],
  },
]

const tripBudget = 6000
const totalCost = activities.reduce((sum, activity) => sum + activity.cost, 0)
const scheduledCount = activities.filter(
  (activity) => activity.dayId !== unscheduledDayId,
).length
const categories = [
  ...new Set(activities.flatMap((activity) => activity.tags)),
].sort()

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        tripName="Cairo Weekend"
        budget={tripBudget}
        totalCost={totalCost}
        scheduledCount={scheduledCount}
      />
      <main className="mx-auto min-w-0 max-w-7xl space-y-4 px-4 py-6 sm:px-6">
        <Toolbar categories={categories} />
        <ItineraryBoard days={days} activities={activities} />
      </main>
    </div>
  )
}
