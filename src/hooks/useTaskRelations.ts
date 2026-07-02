import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { TeamMember, Label } from '../types/task'

export function useTaskRelations(userId: string | undefined, members: TeamMember[], labels: Label[]) {
  const [assigneeMap, setAssigneeMap] = useState<Record<string, string[]>>({})
  const [labelMap, setLabelMap] = useState<Record<string, string[]>>({})

  const refresh = useCallback(async () => {
    if (!userId) return

    const [assigneesRes, labelsRes] = await Promise.all([
      supabase.from('task_assignees').select('task_id, member_id'),
      supabase.from('task_labels').select('task_id, label_id'),
    ])

    const aMap: Record<string, string[]> = {}
    for (const row of assigneesRes.data ?? []) {
      aMap[row.task_id] = [...(aMap[row.task_id] ?? []), row.member_id]
    }

    const lMap: Record<string, string[]> = {}
    for (const row of labelsRes.data ?? []) {
      lMap[row.task_id] = [...(lMap[row.task_id] ?? []), row.label_id]
    }

    setAssigneeMap(aMap)
    setLabelMap(lMap)
  }, [userId])

  useEffect(() => {
    refresh()
  }, [refresh])

  const getAssignees = useCallback(
    (taskId: string): TeamMember[] => {
      const ids = assigneeMap[taskId] ?? []
      return members.filter((m) => ids.includes(m.id))
    },
    [assigneeMap, members]
  )

  const getLabels = useCallback(
    (taskId: string): Label[] => {
      const ids = labelMap[taskId] ?? []
      return labels.filter((l) => ids.includes(l.id))
    },
    [labelMap, labels]
  )

  return { getAssignees, getLabels, refresh }
}