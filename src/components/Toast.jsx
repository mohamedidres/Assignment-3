import { useEffect } from 'react'
import PropTypes from 'prop-types'

export default function Toast({ notice, onDismiss }) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, 4500)
    return () => window.clearTimeout(timer)
  }, [notice, onDismiss])

  return (
    <aside className="fixed inset-x-4 bottom-4 z-20 ml-auto flex max-w-sm items-start gap-3 rounded-md border border-slate-300 bg-white p-3 text-sm shadow-sm">
      <p role={notice.error ? 'alert' : 'status'} className="flex-1">
        {notice.message}
      </p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-teal-800 underline"
      >
        Dismiss
      </button>
    </aside>
  )
}

Toast.propTypes = {
  notice: PropTypes.shape({
    message: PropTypes.string.isRequired,
    error: PropTypes.bool,
  }).isRequired,
  onDismiss: PropTypes.func.isRequired,
}
