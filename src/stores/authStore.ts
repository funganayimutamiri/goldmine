import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { User, Session } from '@supabase/supabase-js'

interface AuthState {
  user: User | null
  session: Session | null
  loading: boolean
  initialized: boolean
}

interface AuthActions {
  initialize: () => Promise<void>
  signUp: (email: string, password: string, name?: string) => Promise<{ error: string | null }>
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signInWithGoogle: () => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  setSession: (session: Session | null) => void
}

export const useAuthStore = create<AuthState & AuthActions>()((set) => ({
  user: null,
  session: null,
  loading: true,
  initialized: false,

  initialize: async () => {
    if (!supabase) {
      set({ loading: false, initialized: true })
      return
    }
    try {
      const { data: { session } } = await supabase.auth.getSession()
      set({
        session,
        user: session?.user ?? null,
        loading: false,
        initialized: true,
      })

      // Listen for auth changes
      supabase.auth.onAuthStateChange((_event, session) => {
        set({
          session,
          user: session?.user ?? null,
        })
        // Sync token to localStorage for the API client interceptor
        if (session?.access_token) {
          localStorage.setItem('auth_token', session.access_token)
        } else {
          localStorage.removeItem('auth_token')
        }
      })
    } catch {
      set({ loading: false, initialized: true })
    }
  },

  signUp: async (email, password, name) => {
    if (!supabase) return { error: 'Auth not configured' }
    set({ loading: true })
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name: name || '' },
      },
    })
    set({ loading: false })
    return { error: error?.message ?? null }
  },

  signIn: async (email, password) => {
    if (!supabase) return { error: 'Auth not configured' }
    set({ loading: true })
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    set({ loading: false })
    return { error: error?.message ?? null }
  },

  signInWithGoogle: async () => {
    if (!supabase) return { error: 'Auth not configured' }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    return { error: error?.message ?? null }
  },

  signOut: async () => {
    if (supabase) await supabase.auth.signOut()
    localStorage.removeItem('auth_token')
    set({ user: null, session: null })
  },

  setSession: (session) => {
    set({
      session,
      user: session?.user ?? null,
    })
  },
}))

// Selectors
export const useUser = () => useAuthStore((s) => s.user)
export const useIsAuthenticated = () => useAuthStore((s) => !!s.session)
export const useAuthLoading = () => useAuthStore((s) => s.loading)
