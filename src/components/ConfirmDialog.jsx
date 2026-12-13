import { closeDialog } from '../utils/dialog.js'
import { useEffect, useId, useRef } from 'react'
import PropTypes from 'prop-types'

export default function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}) {
  const titleId = useId()
  const messageId = useId()
  const dialogRef = useRef(null)
  const cancelRef = useRef(null)
  const confirmRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    cancelRef.current.focus()

    return () => closeDialog(dialog)
  }, [])

  function cancelDialog() {
    dialogRef.current.close()
    onCancel()
  }

  function confirmAction() {
    dialogRef.current.close()
    onConfirm()
  }

  function wrapTab(event) {
    if (event.key !== 'Tab') {
      return
    }

    const firstButton = cancelRef.current
    const lastButton = confirmRef.current
    if (event.shiftKey && event.target === firstButton) {
      event.preventDefault()
      lastButton.focus()
    } else if (!event.shiftKey && event.target === lastButton) {
      event.preventDefault()
      firstButton.focus()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onCancel={(event) => {
        event.preventDefault()
        cancelDialog()
      }}
      onKeyDown={wrapTab}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-md border border-slate-200 bg-white p-5 text-slate-900 backdrop:bg-slate-900/40"
    >
      <h2 id={titleId} className="text-lg font-semibold">
        {title}
      </h2>
      <p id={messageId} className="mt-2 text-sm text-slate-600 wrap-break-word">
        {message}
      </p>
      <div className="mt-4 flex flex-wrap justify-end gap-2 text-sm">
        <button
          ref={cancelRef}
          type="button"
          onClick={cancelDialog}
          className="rounded-md border border-slate-300 px-3 py-2"
        >
          Cancel
        </button>
        <button
          ref={confirmRef}
          type="button"
          onClick={confirmAction}
          className="rounded-md bg-teal-800 px-3 py-2 font-medium text-white"
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}

ConfirmDialog.propTypes = {
  title: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
  confirmLabel: PropTypes.string.isRequired,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
}
