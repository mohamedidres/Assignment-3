import { delay, http, HttpResponse } from 'msw'
import {
  mutationTarget,
  readEntity,
  simulateRemoteChange,
  writeWins,
} from '../context/conflicts.js'
import { applyTripMutation } from '../context/syncReducer.js'
import { isTripHistory } from '../services/storage.js'

const serverKey = 'smart-trip-planner:mock-server'
const timestampUpdates = [
  'UPDATE_ACTIVITY',
  'MOVE_ACTIVITY',
  'RENAME_DAY',
  'ARCHIVE_DAY',
]

function conflictResponse(server, target, mutationId) {
  return HttpResponse.json(
    {
      message: 'The server has a different version.',
      conflict: { server, target, mutationId },
    },
    { status: 409 },
  )
}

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

      const history = stored?.history ?? baseline
      if (!isTripHistory(history)) {
        return HttpResponse.json(
          { message: 'The server baseline is unavailable.' },
          { status: 503 },
        )
      }

      const server = stored ?? { history, revision: 0 }
      const target = mutationTarget(mutation.action)
      const entity = readEntity(history.present, target)
      if (mode === 'conflict' && !mutation.resolution) {
        if (server.lastConflictId !== mutation.id) {
          const timestamp = new Date(
            Math.max(Date.now(), Date.parse(entity?.lastModifiedAt) || 0) + 1,
          ).toISOString()
          const remote = simulateRemoteChange(
            history,
            mutation,
            target,
            timestamp,
          )
          const changed = {
            ...server,
            history: remote,
            revision: server.revision + 1,
            lastConflictId: mutation.id,
          }
          localStorage.setItem(serverKey, JSON.stringify(changed))
          return conflictResponse(changed, target, mutation.id)
        }
        return conflictResponse(server, target, mutation.id)
      }

      const comparesTimestamp =
        !mutation.resolution &&
        entity &&
        timestampUpdates.includes(mutation.action.type)
      const versionMismatch =
        mutation.baseVersion !== undefined &&
        mutation.baseVersion !== (entity?.version ?? 0)
      if (
        (!comparesTimestamp &&
          (revision !== server.revision || versionMismatch)) ||
        revision > server.revision
      ) {
        return conflictResponse(server, target, mutation.id)
      }

      const incomingTimestamp =
        mutation.action.payload?.lastModifiedAt ??
        mutation.action.payload?.timestamp ??
        mutation.timestamp
      const ignored =
        comparesTimestamp &&
        !writeWins(incomingTimestamp, entity.lastModifiedAt)
      const updated = ignored ? history : applyTripMutation(history, mutation)
      const budgetAlreadyMatches =
        mutation.resolution?.target.kind === 'budget' &&
        mutation.resolution.draft.budget === history.present.trip.budget
      if (!ignored && updated === history && !budgetAlreadyMatches) {
        return conflictResponse(server, target, mutation.id)
      }

      const acknowledged = {
        history: updated,
        revision: server.revision + 1,
        lastMutationId: mutation.id,
        ignored: Boolean(ignored),
      }
      localStorage.setItem(serverKey, JSON.stringify(acknowledged))
      return HttpResponse.json(acknowledged)
    } catch {
      return HttpResponse.json(
        { message: 'The mock server could not save the change.' },
        { status: 500 },
      )
    }
  }),
]
