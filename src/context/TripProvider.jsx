import { createContext, useEffect, useReducer, useState } from 'react'
import PropTypes from 'prop-types'
import { loadTripData, saveTripData } from '../services/storage.js'
import { initialHistory, tripHistoryReducer } from './tripReducer.js'

export const TripContext = createContext(null)

export default function TripProvider({ children }) {
  const [history, dispatch] = useReducer(tripHistoryReducer, null)
  const [isOnline, setIsOnline] = useState(() => navigator.onLine)
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    dispatch({ type: 'HYDRATE', payload: loadTripData() ?? initialHistory })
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
    }

    window.addEventListener('online', updateNetworkStatus)
    window.addEventListener('offline', updateNetworkStatus)
    return () => {
      window.removeEventListener('online', updateNetworkStatus)
      window.removeEventListener('offline', updateNetworkStatus)
    }
  }, [])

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
        dispatch,
        canUndo: past.length > 0,
        canRedo: future.length > 0,
        isOnline,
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
    </TripContext.Provider>
  )
}

TripProvider.propTypes = {
  children: PropTypes.node.isRequired,
}
