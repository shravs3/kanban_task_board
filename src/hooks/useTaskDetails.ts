import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Comment, ActivityLogEntry } from '../types/task'

export function useTaskDetails(taskId: string | null, userId: string | undefined) {
  const [assigneeIds, setAssigneeIds] = useState<string[]>([])
  const [labelIds, setLabelIds] = useState<string[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [activity, setActivity] = useState<ActivityLogEntry[]>([])
  const [loading, setLoading] = useState(true)

  const fetchAll = useCallback(async () => {
    if (!taskId) return
    setLoading(true)

    const [assigneesRes, labelsRes, commentsRes, activityRes] = await Promise.all([
      supabase.from('task_assignees').select('member_id').eq('task_id', taskId),
      supabase.from('task_labels').select('label_id').eq('task_id', taskId),
      supabase.from('comments').select('*').eq('task_id', taskId).order('created_at', { ascending: true }),
      supabase.from('activity_log').select('*').eq('task_id', taskId).order('created_at', { ascending: false }),
    ])

    setAssigneeIds((assigneesRes.data ?? []).map((r) => r.member_id))
    setLabelIds((labelsRes.data ?? []).map((r) => r.label_id))
    setComments(commentsRes.data ?? [])
    setActivity(activityRes.data ?? [])
    setLoading(false)
  }, [taskId])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const logActivity = useCallback(async (description: string) => {
    if (!taskId || !userId) return
    const { data } = await supabase
      .from('activity_log')
      .insert({ task_id: taskId, description, user_id: userId })
      .select()
      .single()
    if (data) setActivity((prev) => [data, ...prev])
  }, [taskId, userId])

  const toggleAssignee = useCallback(async (memberId: string) => {
    if (!taskId) return
    const isAssigned = assigneeIds.includes(memberId)

    if (isAssigned) {
      setAssigneeIds((prev) => prev.filter((id) => id !== memberId))
      await supabase.from('task_assignees').delete().eq('task_id', taskId).eq('member_id', memberId)
    } else {
      setAssigneeIds((prev) => [...prev, memberId])
      await supabase.from('task_assignees').insert({ task_id: taskId, member_id: memberId })
    }
  }, [taskId, assigneeIds])

  const toggleLabel = useCallback(async (labelId: string) => {
    if (!taskId) return
    const isApplied = labelIds.includes(labelId)

    if (isApplied) {
      setLabelIds((prev) => prev.filter((id) => id !== labelId))
      await supabase.from('task_labels').delete().eq('task_id', taskId).eq('label_id', labelId)
    } else {
      setLabelIds((prev) => [...prev, labelId])
      await supabase.from('task_labels').insert({ task_id: taskId, label_id: labelId })
    }
  }, [taskId, labelIds])

  const addComment = useCallback(async (content: string) => {
    if (!taskId || !userId) return
    const { data, error } = await supabase
      .from('comments')
      .insert({ task_id: taskId, content, user_id: userId })
      .select()
      .single()

    if (!error && data) setComments((prev) => [...prev, data])
    return { error }
  }, [taskId, userId])

  return {
    assigneeIds, labelIds, comments, activity, loading,
    toggleAssignee, toggleLabel, addComment, logActivity,
  }
}