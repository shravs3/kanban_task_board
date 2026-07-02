import { useState, useMemo } from 'react'
import { useAuth } from './hooks/useAuth'
import { useTasks } from './hooks/useTasks'
import { Board } from './components/Board'
import { NewTaskForm } from './components/NewTaskForm'
import './App.css'

function App() {
  const { user, loading: authLoading, error: authError } = useAuth()
  const { tasks, loading: tasksLoading, error: tasksError, createTask, updateTaskStatus, deleteTask } =
    useTasks(user?.id)
  const [showForm, setShowForm] = useState(false)

  const stats = useMemo(() => {
    const total = tasks.length
    const done = tasks.filter((t) => t.status === 'done').length
    const overdue = tasks.filter((t) => {
      if (!t.due_date || t.status === 'done') return false
      return new Date(t.due_date) < new Date(new Date().toDateString())
    }).length
    return { total, done, overdue }
  }, [tasks])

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
        <button className="btn btn--primary" onClick={() => setShowForm(true)}>
          + New Task
        </button>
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
          <Board tasks={tasks} onUpdateStatus={updateTaskStatus} onDeleteTask={deleteTask} />
        )}
      </main>

      {showForm && (
        <NewTaskForm onCreate={createTask} onClose={() => setShowForm(false)} />
      )}
    </div>
  )
}

export default App