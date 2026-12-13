import { lazy, Suspense } from 'react'
const Details = lazy(() => import('./ActivityDetailModal.jsx'))
const Conflict = lazy(() => import('./ConflictModal.jsx'))
export function ActivityDetailModal(props) {
  return (
    <Suspense fallback={<p role="status">Loading activity details...</p>}>
      <Details {...props} />
    </Suspense>
  )
}
export function ConflictModal(props) {
  return (
    <Suspense fallback={<p role="status">Loading conflict comparison...</p>}>
      <Conflict {...props} />
    </Suspense>
  )
}
