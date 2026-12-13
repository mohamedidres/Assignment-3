import ErrorBoundary from './components/ErrorBoundary.jsx'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import TripProvider from './context/TripProvider.jsx'
import { startMockServer } from './mocks/browser.js'
import './index.css'

async function startApplication() {
  try {
    await startMockServer()
  } catch (error) {
    console.error('Could not start the mock server.', error)
  }

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <ErrorBoundary>
        <TripProvider>
          <App />
        </TripProvider>
      </ErrorBoundary>
    </StrictMode>,
  )
}

void startApplication()
