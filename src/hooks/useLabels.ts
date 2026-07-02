import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Label } from '../types/task'

const LABEL_COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899']

export function useLabels(userId: string | undefined) {
  const [labels, setLabels] = useState<Label[]>([])
  const [loading, setLoading] = useState(true)

  const fetchLabels = useCallback(async () => {
    if (!userId) return
    const { data, error } = await supabase
      .from('labels')
      .select('*')
      .order('created_at', { ascending: true })

    if (!error) setLabels(data ?? [])
    setLoading(false)
  }, [userId])

  useEffect(() => {
    fetchLabels()
  }, [fetchLabels])

  const addLabel = useCallback(async (name: string) => {
    if (!userId) return
    const color = LABEL_COLORS[Math.floor(Math.random() * LABEL_COLORS.length)]
    const { data, error } = await supabase
      .from('labels')
      .insert({ name, color, user_id: userId })
      .select()
      .single()

    if (!error && data) setLabels((prev) => [...prev, data])
    return { data, error }
  }, [userId])

  const removeLabel = useCallback(async (id: string) => {
    setLabels((prev) => prev.filter((l) => l.id !== id))
    await supabase.from('labels').delete().eq('id', id)
  }, [])

  return { labels, loading, addLabel, removeLabel }
}