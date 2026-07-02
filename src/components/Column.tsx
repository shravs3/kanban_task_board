import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { TaskCard } from './TaskCard'
import type { Task, TaskStatus, TeamMember, Label } from '../types/task'
import './Column.css'

interface ColumnProps {
  id: TaskStatus
  title: string
  tasks: Task[]
  onDeleteTask: (id: string) => void
  onOpenTask: (task: Task) => void
  getAssignees: (taskId: string) => TeamMember[]
  getLabels: (taskId: string) => Label[]
}

const COLUMN_ACCENT: Record<TaskStatus, string> = {
  todo: 'var(--col-todo)',
  in_progress: 'var(--col-in-progress)',
  in_review: 'var(--col-in-review)',
  done: 'var(--col-done)',
}

export function Column({ id, title, tasks, onDeleteTask, onOpenTask, getAssignees, getLabels }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div className="column">
      <div className="column__header">
        <span className="column__dot" style={{ background: COLUMN_ACCENT[id] }} />
        <h2 className="column__title">{title}</h2>
        <span className="column__count">{tasks.length}</span>
      </div>

      <div
        ref={setNodeRef}
        className={`column__body ${isOver ? 'column__body--over' : ''}`}
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="column__empty">No tasks yet</div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onDelete={onDeleteTask}
                onOpen={onOpenTask}
                assignees={getAssignees(task.id)}
                labels={getLabels(task.id)}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  )
}