export async function sendTripMutation(mutation, revision, confirmed, mode) {
  const response = await fetch('/api/trip/mutations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mutation,
      revision,
      mode,
      baseline: revision === 0 ? confirmed : undefined,
    }),
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw Object.assign(
      new Error(body?.message ?? `Request failed (${response.status}).`),
      {
        status: response.status,
        conflict: body?.conflict,
      },
    )
  }

  return response.json()
}
