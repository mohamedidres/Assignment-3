import { createContext, useReducer } from 'react'
import PropTypes from 'prop-types'
import { initialState, tripReducer } from './tripReducer.js'

export const TripContext = createContext(null)

export default function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState)

  return (
    <TripContext.Provider value={{ state, dispatch }}>
      {children}
    </TripContext.Provider>
  )
}

TripProvider.propTypes = {
  children: PropTypes.node.isRequired,
}
