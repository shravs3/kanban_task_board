import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { TeamMember } from '../types/task'

const MEMBER_COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6']

export function useTeamMembers(userId: string | undefined) {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)

  const fetchMembers = useCallback(async () => {
    if (!userId) return
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .order('created_at', { ascending: true })

    if (!error) setMembers(data ?? [])
    setLoading(false)
  }, [userId])

  useEffect(() => {
    fetchMembers()
  }, [fetchMembers])

  const addMember = useCallback(async (name: string) => {
    if (!userId) return
    const color = MEMBER_COLORS[Math.floor(Math.random() * MEMBER_COLORS.length)]
    const { data, error } = await supabase
      .from('team_members')
      .insert({ name, color, user_id: userId })
      .select()
      .single()

    if (!error && data) setMembers((prev) => [...prev, data])
    return { data, error }
  }, [userId])

  const removeMember = useCallback(async (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id))
    await supabase.from('team_members').delete().eq('id', id)
  }, [])

  return { members, loading, addMember, removeMember }
}