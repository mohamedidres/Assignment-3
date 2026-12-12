import {
  createContext,
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react'
import PropTypes from 'prop-types'
import Toast from '../components/Toast.jsx'
import { sendTripMutation } from '../services/api.js'
import { loadTripData, saveTripData } from '../services/storage.js'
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
  const inFlight = useRef(null)
  const pendingCount = history?.pendingMutations.length ?? 0
  const isSyncing = isOnline && syncRequested && pendingCount > 0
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
    function updateNetworkStatus() {
      setIsOnline(navigator.onLine)
      if (!navigator.onLine) {
        setSyncRequested(false)
        setToast({ message: 'Working offline. Changes are saved locally.' })
      }
    }

    window.addEventListener('online', updateNetworkStatus)
    window.addEventListener('offline', updateNetworkStatus)
    return () => {
      window.removeEventListener('online', updateNetworkStatus)
      window.removeEventListener('offline', updateNetworkStatus)
    }
  }, [])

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
        setToast((previous) =>
          previous?.error ? previous : { message: 'Changes saved.' },
        )
      } catch (error) {
        inFlight.current = null
        if (error.status === 500) {
          dispatch({ type: 'REJECT_MUTATION', payload: { id: mutation.id } })
          setToast({ message: 'Update failed. Changes reverted.', error: true })
          return
        }

        setSyncRequested(false)
        const message = error.status
          ? `Synchronization failed (HTTP ${error.status}). Changes remain queued.`
          : 'Network unavailable. Changes remain queued.'
        setSyncError(message)
        setToast({ message, error: true })
      }
    }

    void sendQueuedMutation()
  }, [history, isSyncing, mode])

  function queueMutation(action) {
    dispatch({
      type: 'QUEUE_MUTATION',
      payload: {
        id: crypto.randomUUID(),
        action,
        timestamp: new Date().toISOString(),
      },
    })
    if (isOnline && pendingCount === 0) {
      requestSync()
    }
  }

  function requestSync() {
    setSyncError('')
    setSyncRequested(true)
  }

  let syncStatus =
    syncError || (pendingCount > 0 ? 'Awaiting manual sync' : 'Up to date')
  if (!isOnline) syncStatus = 'Offline'
  if (isSyncing) syncStatus = 'Syncing'

  if (!history) {
    return (
      <div role="status" aria-busy="true" className="min-h-screen bg-slate-50">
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
        dispatch: queueMutation,
        canUndo: past.length > 0,
        canRedo: future.length > 0,
        isOnline,
        syncControls: {
          mode,
          onModeChange: setMode,
          status: syncStatus,
          pendingCount,
          canSync: isOnline && pendingCount > 0 && !isSyncing,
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
      {toast && <Toast notice={toast} onDismiss={dismissToast} />}
    </TripContext.Provider>
  )
}

TripProvider.propTypes = {
  children: PropTypes.node.isRequired,
}
