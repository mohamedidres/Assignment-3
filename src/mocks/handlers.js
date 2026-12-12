import { delay, http, HttpResponse } from 'msw'
import { applyTripMutation } from '../context/syncReducer.js'
import { isTripHistory } from '../services/storage.js'

const serverKey = 'smart-trip-planner:mock-server'

export const handlers = [
  http.post('/api/trip/mutations', async ({ request }) => {
    const { mutation, revision, baseline, mode } = await request.json()
    await delay(900)

    if (!navigator.onLine) {
      return HttpResponse.error()
    }

    try {
      const stored = JSON.parse(localStorage.getItem(serverKey))
      if (stored?.lastMutationId === mutation.id) {
        return HttpResponse.json(stored)
      }

      if (mode === 'error') {
        return HttpResponse.json(
          { message: 'Simulated server error.' },
          { status: 500 },
        )
      }

      // Bootstrap once from the confirmed local baseline when upgrading an existing browser.
      const history = stored?.history ?? baseline
      if (revision !== (stored?.revision ?? 0) || !isTripHistory(history)) {
        return HttpResponse.json(
          { message: 'The mock server revision changed.' },
          { status: 409 },
        )
      }

      const updated = applyTripMutation(history, mutation)
      if (updated === history) {
        return HttpResponse.json(
          { message: 'The mutation no longer applies.' },
          { status: 409 },
        )
      }

      const server = {
        history: updated,
        revision: revision + 1,
        lastMutationId: mutation.id,
      }
      localStorage.setItem(serverKey, JSON.stringify(server))
      return HttpResponse.json(server)
    } catch {
      return HttpResponse.json(
        { message: 'The mock server could not save the change.' },
        { status: 500 },
      )
    }
  }),
]
