import { Component } from 'react'
import PropTypes from 'prop-types'
export default class ErrorBoundary extends Component {
  static propTypes = { children: PropTypes.node.isRequired }
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return (
        <main className="min-h-screen bg-white p-6 text-slate-900">
          <h1 role="alert">The itinerary could not be displayed.</h1>
          <button
            className="mt-3 rounded-md border p-2"
            onClick={() => window.location.reload()}
          >
            Reload planner
          </button>
        </main>
      )
    return this.props.children
  }
}
