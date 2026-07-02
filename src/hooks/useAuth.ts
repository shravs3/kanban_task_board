import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { User } from '@supabase/supabase-js'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function initAuth() {
      try {
        // Check if there's already a session
        const { data: { session } } = await supabase.auth.getSession()

        if (session?.user) {
          if (mounted) {
            setUser(session.user)
            setLoading(false)
          }
          return
        }

        // No session yet — sign in anonymously
        const { data, error: signInError } = await supabase.auth.signInAnonymously()

        if (signInError) throw signInError

        if (mounted) {
          setUser(data.user)
          setLoading(false)
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Authentication failed')
          setLoading(false)
        }
      }
    }

    initAuth()

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setUser(session?.user ?? null)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  return { user, loading, error }
}