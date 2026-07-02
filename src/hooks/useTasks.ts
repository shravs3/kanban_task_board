import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Task, NewTask, TaskStatus } from '../types/task'

export function useTasks(userId: string | undefined) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = useCallback(async () => {
    if (!userId) return

    setLoading(true)
    setError(null)

    const { data, error: fetchError } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setTasks(data ?? [])
    }
    setLoading(false)
  }, [userId])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const createTask = useCallback(async (newTask: NewTask) => {
    if (!userId) return { error: 'Not authenticated' }

    const { data, error: insertError } = await supabase
      .from('tasks')
      .insert({
        title: newTask.title,
        description: newTask.description || null,
        priority: newTask.priority || 'normal',
        due_date: newTask.due_date || null,
        user_id: userId,
        status: 'todo' as TaskStatus,
      })
      .select()
      .single()

    if (insertError) {
      setError(insertError.message)
      return { error: insertError.message }
    }

    setTasks((prev) => [data, ...prev])

    await supabase.from('activity_log').insert({
      task_id: data.id,
      description: 'Task created',
      user_id: userId,
    })

    return { data }
  }, [userId])

  const updateTaskStatus = useCallback(async (taskId: string, status: TaskStatus) => {
    const task = tasks.find((t) => t.id === taskId)
    const prevStatus = task?.status

    // Optimistic update — update UI immediately, before the server confirms
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status } : t))
    )

    const { error: updateError } = await supabase
      .from('tasks')
      .update({ status })
      .eq('id', taskId)

    if (updateError) {
      setError(updateError.message)
      // Roll back on failure
      fetchTasks()
      return
    }

    if (userId && prevStatus && prevStatus !== status) {
      const labelMap: Record<TaskStatus, string> = {
        todo: 'To Do',
        in_progress: 'In Progress',
        in_review: 'In Review',
        done: 'Done',
      }
      await supabase.from('activity_log').insert({
        task_id: taskId,
        description: `Moved from ${labelMap[prevStatus]} → ${labelMap[status]}`,
        user_id: userId,
      })
    }
  }, [fetchTasks, tasks, userId])

  const deleteTask = useCallback(async (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId))

    const { error: deleteError } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId)

    if (deleteError) {
      setError(deleteError.message)
      fetchTasks()
    }
  }, [fetchTasks])

  return { tasks, loading, error, createTask, updateTaskStatus, deleteTask }
}