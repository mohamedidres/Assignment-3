import { createContext, useReducer } from 'react'
import PropTypes from 'prop-types'
import { initialHistory, tripHistoryReducer } from './tripReducer.js'

export const TripContext = createContext(null)

export default function TripProvider({ children }) {
  const [history, dispatch] = useReducer(tripHistoryReducer, initialHistory)
  const { past, present, future } = history

  return (
    <TripContext.Provider
      value={{
        state: present,
        dispatch,
        canUndo: past.length > 0,
        canRedo: future.length > 0,
      }}
    >
      {children}
    </TripContext.Provider>
  )
}

TripProvider.propTypes = {
  children: PropTypes.node.isRequired,
}
