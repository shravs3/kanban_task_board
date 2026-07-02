import { useState, useMemo } from 'react'
import { useAuth } from './hooks/useAuth'
import { useTasks } from './hooks/useTasks'
import { useTeamMembers } from './hooks/useTeamMembers'
import { useLabels } from './hooks/useLabels'
import { useTaskRelations } from './hooks/useTaskRelations'
import { Board } from './components/Board'
import { NewTaskForm } from './components/NewTaskForm'
import { TaskDetailPanel } from './components/TaskDetailPanel'
import { ManageModal } from './components/ManageModal'
import type { Task, TaskPriority } from './types/task'
import './App.css'

function App() {
  const { user, loading: authLoading, error: authError } = useAuth()
  const { tasks, loading: tasksLoading, error: tasksError, createTask, updateTaskStatus, deleteTask } =
    useTasks(user?.id)
  const { members, addMember, removeMember } = useTeamMembers(user?.id)
  const { labels, addLabel, removeLabel } = useLabels(user?.id)
  const { getAssignees, getLabels, refresh: refreshRelations } = useTaskRelations(user?.id, members, labels)

  const [showForm, setShowForm] = useState(false)
  const [showManage, setShowManage] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all')

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase())
      const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter
      return matchesSearch && matchesPriority
    })
  }, [tasks, search, priorityFilter])

  const stats = useMemo(() => {
    const total = tasks.length
    const done = tasks.filter((t) => t.status === 'done').length
    const overdue = tasks.filter((t) => {
      if (!t.due_date || t.status === 'done') return false
      return new Date(t.due_date) < new Date(new Date().toDateString())
    }).length
    return { total, done, overdue }
  }, [tasks])

  // Close detail panel and refresh relation lookups (in case assignees/labels changed)
  function handleCloseDetail() {
    setSelectedTask(null)
    refreshRelations()
  }

  if (authLoading) {
    return (
      <div className="state-screen">
        <div className="spinner" />
        <p>Signing in as guest...</p>
      </div>
    )
  }

  if (authError) {
    return (
      <div className="state-screen">
        <p className="state-screen__error">Couldn't sign in: {authError}</p>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__left">
          <h1>Task Board</h1>
          <div className="app-header__stats">
            <span>{stats.total} tasks</span>
            <span className="dot">·</span>
            <span>{stats.done} done</span>
            {stats.overdue > 0 && (
              <>
                <span className="dot">·</span>
                <span className="stat-overdue">{stats.overdue} overdue</span>
              </>
            )}
          </div>
        </div>

        <div className="app-header__right">
          <input
            type="text"
            className="search-input"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="priority-filter"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'all')}
          >
            <option value="all">All priorities</option>
            <option value="low">Low</option>
            <option value="normal">Normal</option>
            <option value="high">High</option>
          </select>
          <button className="btn btn--ghost" onClick={() => setShowManage(true)}>
            Team & Labels
          </button>
          <button className="btn btn--primary" onClick={() => setShowForm(true)}>
            + New Task
          </button>
        </div>
      </header>

      {tasksError && (
        <div className="app-banner app-banner--error">
          Something went wrong loading tasks: {tasksError}
        </div>
      )}

      <main className="app-main">
        {tasksLoading ? (
          <div className="state-screen">
            <div className="spinner" />
            <p>Loading your tasks...</p>
          </div>
        ) : (
          <Board
            tasks={filteredTasks}
            onUpdateStatus={updateTaskStatus}
            onDeleteTask={deleteTask}
            onOpenTask={setSelectedTask}
            getAssignees={getAssignees}
            getLabels={getLabels}
          />
        )}
      </main>

      {showForm && (
        <NewTaskForm onCreate={createTask} onClose={() => setShowForm(false)} />
      )}

      {showManage && (
        <ManageModal
          members={members}
          labels={labels}
          onAddMember={addMember}
          onRemoveMember={removeMember}
          onAddLabel={addLabel}
          onRemoveLabel={removeLabel}
          onClose={() => setShowManage(false)}
        />
      )}

      {selectedTask && user && (
        <TaskDetailPanel
          task={selectedTask}
          userId={user.id}
          members={members}
          labels={labels}
          onClose={handleCloseDetail}
        />
      )}
    </div>
  )
}

export default App