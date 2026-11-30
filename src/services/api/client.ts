import axios, { AxiosError } from 'axios'
import axiosRetry from 'axios-retry'
import { supabase } from '../../lib/supabase'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor: attach Supabase JWT
apiClient.interceptors.request.use(
  async (config) => {
    if (supabase) {
      // Try to get fresh token from Supabase session
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.access_token) {
        config.headers.Authorization = `Bearer ${session.access_token}`
        return config
      }
    }
    // Fallback to localStorage (for legacy/testing)
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      if (supabase) {
        // Try to refresh the session
        const { error: refreshError } = await supabase.auth.refreshSession()
        if (refreshError) {
          localStorage.removeItem('auth_token')
          window.location.href = '/login'
        }
      } else {
        localStorage.removeItem('auth_token')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// Configure retry logic
axiosRetry(apiClient, {
  retries: 3,
  retryDelay: (retryCount) => {
    return Math.min(1000 * Math.pow(2, retryCount), 30000)
  },
  retryCondition: (error) => {
    return (
      axiosRetry.isNetworkOrIdempotentRequestError(error) ||
      (error.response?.status ?? 0) >= 500
    )
  },
  onRetry: (retryCount, _error, requestConfig) => {
    console.log(`Retry attempt ${retryCount} for ${requestConfig.url}`)
  },
})

// Rate limiting helper
class RateLimiter {
  private queue: Array<() => void> = []
  private processing = false
  private lastRequestTime = 0
  private minInterval: number

  constructor(requestsPerMinute: number) {
    this.minInterval = 60000 / requestsPerMinute
  }

  async throttle<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await fn()
          resolve(result)
        } catch (error) {
          reject(error)
        }
      })
      this.processQueue()
    })
  }

  private async processQueue() {
    if (this.processing || this.queue.length === 0) return

    this.processing = true
    const now = Date.now()
    const timeSinceLastRequest = now - this.lastRequestTime

    if (timeSinceLastRequest < this.minInterval) {
      await new Promise(resolve =>
        setTimeout(resolve, this.minInterval - timeSinceLastRequest)
      )
    }

    const task = this.queue.shift()
    this.lastRequestTime = Date.now()

    if (task) {
      await task()
    }

    this.processing = false

    if (this.queue.length > 0) {
      this.processQueue()
    }
  }
}

export const claudeRateLimiter = new RateLimiter(50)
