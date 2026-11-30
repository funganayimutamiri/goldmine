import { useEffect, useRef, useCallback, useState } from 'react'
import { useAuthStore } from '../stores/authStore'

type EventHandler = (data: unknown) => void

export function useEventSource(projectId: string | null) {
  const [connected, setConnected] = useState(false)
  const eventSourceRef = useRef<EventSource | null>(null)
  const handlersRef = useRef<Map<string, Set<EventHandler>>>(new Map())
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const connectRef = useRef<() => void>(() => {})
  const session = useAuthStore((s) => s.session)

  const connect = useCallback(() => {
    if (!projectId) return

    // Close existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
    }

    const baseUrl = import.meta.env.VITE_API_URL || '/api'
    const token = session?.access_token || localStorage.getItem('auth_token') || ''
    const url = `${baseUrl}/events/${projectId}?token=${encodeURIComponent(token)}`

    const es = new EventSource(url)
    eventSourceRef.current = es

    es.addEventListener('connected', () => {
      setConnected(true)
      console.log('[SSE] Connected to', projectId)
    })

    es.addEventListener('job_update', (event) => {
      const data = JSON.parse(event.data)
      const handlers = handlersRef.current.get('job_update')
      handlers?.forEach((handler) => handler(data))
    })

    es.addEventListener('pipeline_update', (event) => {
      const data = JSON.parse(event.data)
      const handlers = handlersRef.current.get('pipeline_update')
      handlers?.forEach((handler) => handler(data))
    })

    es.onerror = () => {
      setConnected(false)
      es.close()

      // Auto-reconnect with backoff
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
      reconnectTimeoutRef.current = setTimeout(() => connectRef.current(), 3000)
    }
  }, [projectId, session?.access_token])

  useEffect(() => {
    connectRef.current = connect
  }, [connect])

  // Connect on mount / projectId change
  useEffect(() => {
    connect()

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
    }
  }, [connect])

  // Register event handler
  const on = useCallback((eventType: string, handler: EventHandler) => {
    if (!handlersRef.current.has(eventType)) {
      handlersRef.current.set(eventType, new Set())
    }
    handlersRef.current.get(eventType)!.add(handler)

    // Return unsubscribe function
    return () => {
      handlersRef.current.get(eventType)?.delete(handler)
    }
  }, [])

  return { connected, on }
}

/**
 * Hook that replaces polling for job status updates.
 * Use instead of refetchInterval-based polling.
 */
export function useJobUpdates(
  projectId: string | null,
  onJobUpdate: (data: {
    job_id: string
    status: string
    result?: unknown
    error?: string
    progress?: number
  }) => void,
) {
  const { on } = useEventSource(projectId)

  useEffect(() => {
    return on('job_update', onJobUpdate as EventHandler)
  }, [on, onJobUpdate])
}
