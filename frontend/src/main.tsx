import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import axios from 'axios'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import './index.css'
import App from './App.tsx'
import ErrorBoundary from './components/ErrorBoundary.tsx'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        const isClientError = axios.isAxiosError(error) && error.response !== undefined && error.response.status < 500
        return !isClientError && failureCount < 2
      }
    }
  }
})

const setGlow = (glass: HTMLElement, x: number, y: number) => {
  glass.style.setProperty('--mx', `${x}px`)
  glass.style.setProperty('--my', `${y}px`)
}

document.addEventListener('pointermove', (event) => {
  const glass = (event.target as Element | null)?.closest?.<HTMLElement>('.glass')
  if (!glass) return
  const rect = glass.getBoundingClientRect()
  glass.dataset.glow = 'on'
  setGlow(glass, event.clientX - rect.left, event.clientY - rect.top)
})

document.addEventListener('pointerout', (event) => {
  const glass = (event.target as Element | null)?.closest?.<HTMLElement>('.glass')
  if (!glass || glass.contains(event.relatedTarget as Node | null)) return
  const active = glass.querySelector<HTMLElement>('[aria-checked="true"], .status-filter__button--active')
  if (active) {
    const rect = glass.getBoundingClientRect()
    const target = active.getBoundingClientRect()
    setGlow(glass, target.left - rect.left + target.width / 2, target.top - rect.top + target.height / 2)
  }
  glass.dataset.glow = 'off'
})

const CONTENT = '.task-item, .task-form, .task-list, .tasks-page__empty, .tasks-page__message'
let adaptFrame = 0

const adaptGlass = () => {
  adaptFrame = 0
  document.querySelectorAll<HTMLElement>('.glass').forEach((glass) => {
    const rect = glass.getBoundingClientRect()
    const y = rect.top + rect.height / 2
    const isOverContent = [0.15, 0.5, 0.85].some((share) =>
      document
        .elementsFromPoint(rect.left + rect.width * share, y)
        .some((element) => !glass.contains(element) && element.matches(CONTENT))
    )
    glass.dataset.over = isOverContent ? 'content' : 'clear'
  })
}

const scheduleAdapt = () => {
  if (!adaptFrame) adaptFrame = requestAnimationFrame(adaptGlass)
}

window.addEventListener('scroll', scheduleAdapt, { passive: true })
window.addEventListener('resize', scheduleAdapt)
new ResizeObserver(scheduleAdapt).observe(document.body)
new MutationObserver(scheduleAdapt).observe(document.body, { childList: true, subtree: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <MotionConfig reducedMotion='user'>
          <ErrorBoundary>
            <App />
          </ErrorBoundary>
        </MotionConfig>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
