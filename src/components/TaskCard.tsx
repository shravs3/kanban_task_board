import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task, Label, TeamMember } from '../types/task'
import './TaskCard.css'

interface TaskCardProps {
  task: Task
  onDelete: (id: string) => void
  onOpen: (task: Task) => void
  assignees?: TeamMember[]
  labels?: Label[]
}

function formatDueDate(dateStr: string | null) {
  if (!dateStr) return null
  const date = new Date(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diffDays = Math.round((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

  const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  if (diffDays < 0) return { label: `${label} (overdue)`, urgency: 'overdue' }
  if (diffDays === 0) return { label: `${label} (today)`, urgency: 'soon' }
  if (diffDays <= 2) return { label, urgency: 'soon' }
  return { label, urgency: 'normal' }
}

export function TaskCard({ task, onDelete, onOpen, assignees = [], labels = [] }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  const due = formatDueDate(task.due_date)

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`task-card task-card--${task.status}`}
      onClick={() => onOpen(task)}
    >
      <div className="task-card__header">
        <span className={`task-card__priority task-card__priority--${task.priority}`} />
        <button
          className="task-card__delete"
          onClick={(e) => {
            e.stopPropagation()
            onDelete(task.id)
          }}
          aria-label="Delete task"
        >
          ×
        </button>
      </div>
      <p className="task-card__title">{task.title}</p>
      {task.description && (
        <p className="task-card__description">{task.description}</p>
      )}

      {labels.length > 0 && (
        <div className="task-card__labels">
          {labels.map((l) => (
            <span key={l.id} className="task-card__label-chip" style={{ background: l.color }}>
              {l.name}
            </span>
          ))}
        </div>
      )}

      <div className="task-card__footer">
        {due && (
          <span className={`task-card__due task-card__due--${due.urgency}`}>
            {due.label}
          </span>
        )}
        {assignees.length > 0 && (
          <div className="task-card__avatars">
            {assignees.slice(0, 3).map((a) => (
              <span
                key={a.id}
                className="task-card__avatar"
                style={{ background: a.color }}
                title={a.name}
              >
                {a.name.charAt(0).toUpperCase()}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}