import { setupWorker } from 'msw/browser'
import { handlers } from './handlers.js'

const worker = setupWorker(...handlers)

export function startMockServer() {
  return worker.start({
    quiet: true,
    onUnhandledRequest: 'bypass',
    serviceWorker: {
      url: import.meta.env.PROD
        ? '/offline-worker.js'
        : '/mockServiceWorker.js',
    },
  })
}
