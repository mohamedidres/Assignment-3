// Native dialogs restore the opener unless it has left the document.
export function closeDialog(dialog) {
  dialog.close()
  requestAnimationFrame(() => {
    if (document.activeElement === document.body) {
      const fallback =
        document.getElementById('resolve-conflict') ??
        document.getElementById('quick-add')
      fallback?.focus()
    }
  })
}
