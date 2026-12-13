import {
  createContext,
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react'
import PropTypes from 'prop-types'
import { ConflictModal } from '../components/LazyModals.jsx'
import { initialState } from './tripReducer.js'
import { createPerformanceTrip } from '../utils/seed.js'
import { saveReset } from '../services/storage.js'
import Toast from '../components/Toast.jsx'
import { sendTripMutation } from '../services/api.js'
import { loadTripData, saveTripData } from '../services/storage.js'
import { readEntity } from './conflicts.js'
import { syncReducer } from './syncReducer.js'

export const TripContext = createContext(null)

export default function TripProvider({ children }) {
  const [history, dispatch] = useReducer(syncReducer, null)
  const [isOnline, setIsOnline] = useState(() => navigator.onLine)
  const [saveFailed, setSaveFailed] = useState(false)
  const [mode, setMode] = useState('normal')
  const [syncRequested, setSyncRequested] = useState(false)
  const [syncError, setSyncError] = useState('')
  const [toast, setToast] = useState(null)
  const [isConflictOpen, setConflictOpen] = useState(false)
  const inFlight = useRef(null)
  const pendingCount = history?.pendingMutations.length ?? 0
  const conflict = history?.conflict
  const conflictBlocked = Boolean(conflict && !conflict.resolving)
  const isSyncing =
    isOnline && syncRequested && pendingCount > 0 && !conflictBlocked
  const dismissToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    dispatch({ type: 'HYDRATE_SYNC', payload: loadTripData() })
  }, [])

  useEffect(() => {
    if (history) {
      const saved = saveTripData(history)
      queueMicrotask(() => setSaveFailed(!saved))
    }
  }, [history])

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true)
      setSyncError('')
      setSyncRequested(true)
    }

    function handleOffline() {
      setIsOnline(false)
      setSyncRequested(false)
      setToast({ message: 'Working offline.', statusOnly: true })
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (
        navigator.onLine &&
        pendingCount > 0 &&
        !conflictBlocked &&
        !inFlight.current
      ) {
        setSyncRequested(true)
      }
    }, 30000)
    return () => window.clearInterval(timer)
  }, [pendingCount, conflictBlocked])

  useEffect(() => {
    const mutation = history?.pendingMutations[0]
    if (!isSyncing || !mutation || inFlight.current) {
      return
    }

    inFlight.current = mutation.id

    async function sendQueuedMutation() {
      try {
        const server = await sendTripMutation(
          mutation,
          history.revision,
          history.confirmed,
          mode,
        )
        inFlight.current = null
        dispatch({ type: 'ACK_MUTATION', payload: { id: mutation.id, server } })
        if (mutation.resolution) {
          setToast({ message: 'Your version was synchronized.' })
        } else if (server.ignored) {
          setToast({ message: 'The latest server version was kept.' })
        } else {
          setToast((previous) =>
            previous?.error
              ? previous
              : { message: 'Changes saved.', statusOnly: true },
          )
        }
      } catch (error) {
        inFlight.current = null
        if (
          error.status === 409 &&
          error.conflict?.mutationId === mutation.id
        ) {
          dispatch({
            type: 'SYNC_CONFLICT',
            payload: { id: mutation.id, ...error.conflict },
          })
          setSyncRequested(false)
          setConflictOpen(true)
          return
        }
        if (error.status === 500) {
          if (mutation.resolution) {
            dispatch({ type: 'RESOLUTION_FAILED' })
            setSyncRequested(false)
            setToast({
              message: 'Resolution failed. Your change is still queued.',
              error: true,
            })
            return
          }
          dispatch({ type: 'REJECT_MUTATION', payload: { id: mutation.id } })
          setToast({
            message: 'Update failed (HTTP 500). Changes reverted.',
            error: true,
          })
          return
        }

        setSyncRequested(false)
        const message = error.status
          ? `Synchronization failed (HTTP ${error.status}). Changes remain queued.`
          : 'Synchronization failed. Network unavailable. Changes remain queued.'
        setSyncError(message)
        setToast({ message, error: true, statusOnly: true })
      }
    }

    void sendQueuedMutation()
  }, [history, isSyncing, mode])

  const queueMutation = useCallback(function queueMutation(action) {
    dispatch({
      type: 'QUEUE_MUTATION',
      payload: {
        id: crypto.randomUUID(),
        action,
        timestamp: new Date().toISOString(),
      },
    })
    if (navigator.onLine) {
      setSyncRequested(true)
      setSyncError('')
    }
  }, [])
  const canReset = !pendingCount && !conflict && !isSyncing
  function resetTrip(large) {
    if (!canReset || inFlight.current) return
    const present = {
      ...(large ? createPerformanceTrip() : initialState),
      snapshotId: crypto.randomUUID(),
    }
    const confirmed = { past: [], present, future: [] }
    const next = { ...confirmed, confirmed, revision: 0, pendingMutations: [] }
    if (!saveReset(next)) {
      setToast({ error: true, message: 'Reset failed. Check browser storage.' })
      return
    }
    dispatch({ type: 'RESET_TRIP', payload: next })
    setMode('normal')
    setSyncError('')
    setSyncRequested(false)
    setToast(null)
  }

  function requestSync() {
    setSyncError('')
    setSyncRequested(true)
  }

  function keepLocalVersion() {
    document.getElementById('mock-response-mode')?.focus()
    const remote = readEntity(conflict.server.history.present, conflict.target)
    const latest = Math.max(
      Date.now(),
      (Date.parse(remote?.lastModifiedAt) || 0) + 1,
    )
    dispatch({ type: 'KEEP_LOCAL', payload: new Date(latest).toISOString() })
    setConflictOpen(false)
    requestSync()
  }

  function useServerVersion() {
    document.getElementById('mock-response-mode')?.focus()
    dispatch({
      type: 'ACCEPT_SERVER',
      payload: { id: conflict.id, server: conflict.server },
    })
    setConflictOpen(false)
    setToast({ message: 'Server version accepted.' })
    requestSync()
  }

  let syncStatus =
    syncError ||
    (pendingCount > 0 ? 'Awaiting synchronization' : 'All changes synced')
  if (!isOnline)
    syncStatus = saveFailed
      ? 'Offline — local save failed'
      : 'Offline — changes saved locally'
  if (isSyncing) syncStatus = 'Syncing'
  if (conflictBlocked) syncStatus = 'Conflict (HTTP 409) requires resolution'

  if (!history) {
    return (
      <div role="status" className="min-h-screen bg-slate-50">
        <p className="sr-only">Loading saved itinerary.</p>
        <div aria-hidden="true">
          <div className="border-b border-slate-200 bg-white">
            <div className="mx-auto max-w-7xl space-y-3 px-4 py-6 sm:px-6">
              <div className="h-5 w-40 rounded bg-slate-200" />
              <div className="h-8 max-w-sm rounded bg-slate-100" />
            </div>
          </div>
          <div className="mx-auto flex max-w-7xl gap-4 overflow-hidden px-4 py-6 sm:px-6">
            {['ideas', 'first day', 'second day'].map((column) => (
              <div
                key={column}
                className="h-44 min-w-56 flex-1 rounded-md border border-slate-200 bg-slate-100 p-3"
              >
                <div className="h-4 w-28 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const { past, present, future } = history

  return (
    <TripContext.Provider
      value={{
        state: present,
        canReset,
        resetTrip,
        dispatch: queueMutation,
        canUndo: past.length > 0,
        canRedo: future.length > 0,
        isOnline,
        syncControls: {
          mode,
          onModeChange: setMode,
          status: syncStatus,
          pendingCount,
          canSync:
            isOnline && pendingCount > 0 && !isSyncing && !conflictBlocked,
          hasConflict: conflictBlocked,
          onResolveConflict: () => setConflictOpen(true),
          onSync: requestSync,
        },
      }}
    >
      {saveFailed && (
        <p
          role="alert"
          className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-900"
        >
          Changes could not be saved to this browser. They may be lost on
          reload.
        </p>
      )}
      {children}
      {isConflictOpen && conflictBlocked && (
        <ConflictModal
          conflict={conflict}
          onKeep={keepLocalVersion}
          onUseServer={useServerVersion}
          onClose={() => setConflictOpen(false)}
        />
      )}
      <p className="sr-only" role="status">
        {!toast?.statusOnly && !toast?.error && toast?.message}
      </p>
      <p className="sr-only" role="alert">
        {!toast?.statusOnly && toast?.error && toast.message}
      </p>
      {toast && <Toast notice={toast} onDismiss={dismissToast} />}
    </TripContext.Provider>
  )
}

TripProvider.propTypes = {
  children: PropTypes.node.isRequired,
}
