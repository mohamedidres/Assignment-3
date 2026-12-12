export function validateDayTitle(value) {
  const title = value.trim()
  return { title, error: title ? '' : 'Enter a day title.' }
}
