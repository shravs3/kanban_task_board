import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import type { DragStartEvent, DragEndEvent } from '@dnd-kit/core'
import { Column } from './Column'
import { TaskCard } from './TaskCard'
import type { Task, TaskStatus, TeamMember, Label } from '../types/task'
import './Board.css'

interface BoardProps {
  tasks: Task[]
  onUpdateStatus: (taskId: string, status: TaskStatus) => void
  onDeleteTask: (id: string) => void
  onOpenTask: (task: Task) => void
  getAssignees: (taskId: string) => TeamMember[]
  getLabels: (taskId: string) => Label[]
}

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'in_review', title: 'In Review' },
  { id: 'done', title: 'Done' },
]

export function Board({ tasks, onUpdateStatus, onDeleteTask, onOpenTask, getAssignees, getLabels }: BoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  )

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id)
    setActiveTask(task ?? null)
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveTask(null)

    if (!over) return

    const draggedTask = tasks.find((t) => t.id === active.id)
    if (!draggedTask) return

    const overId = over.id as string
    const overColumn = COLUMNS.find((c) => c.id === overId)
    const targetStatus: TaskStatus = overColumn
      ? overColumn.id
      : (tasks.find((t) => t.id === overId)?.status ?? draggedTask.status)

    if (targetStatus !== draggedTask.status) {
      onUpdateStatus(draggedTask.id, targetStatus)
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="board">
        {COLUMNS.map((col) => (
          <Column
            key={col.id}
            id={col.id}
            title={col.title}
            tasks={tasks.filter((t) => t.status === col.id)}
            onDeleteTask={onDeleteTask}
            onOpenTask={onOpenTask}
            getAssignees={getAssignees}
            getLabels={getLabels}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} onDelete={() => {}} onOpen={() => {}} /> : null}
      </DragOverlay>
    </DndContext>
  )
}