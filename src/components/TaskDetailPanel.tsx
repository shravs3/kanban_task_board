import { useState } from 'react'
import type { Task, TeamMember, Label } from '../types/task'
import { useTaskDetails } from '../hooks/useTaskDetails'
import './TaskDetailPanel.css'

interface TaskDetailPanelProps {
  task: Task
  userId: string
  members: TeamMember[]
  labels: Label[]
  onClose: () => void
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function TaskDetailPanel({ task, userId, members, labels, onClose }: TaskDetailPanelProps) {
  const {
    assigneeIds, labelIds, comments, activity,
    toggleAssignee, toggleLabel, addComment,
  } = useTaskDetails(task.id, userId)

  const [commentText, setCommentText] = useState('')
  const [tab, setTab] = useState<'details' | 'activity'>('details')

  async function handleAddComment() {
    if (!commentText.trim()) return
    await addComment(commentText.trim())
    setCommentText('')
  }

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-panel" onClick={(e) => e.stopPropagation()}>
        <div className="detail-panel__header">
          <h2>{task.title}</h2>
          <button className="modal__close" onClick={onClose}>×</button>
        </div>

        {task.description && (
          <p className="detail-panel__description">{task.description}</p>
        )}

        <div className="detail-tabs">
          <button
            className={`detail-tab ${tab === 'details' ? 'detail-tab--active' : ''}`}
            onClick={() => setTab('details')}
          >
            Details
          </button>
          <button
            className={`detail-tab ${tab === 'activity' ? 'detail-tab--active' : ''}`}
            onClick={() => setTab('activity')}
          >
            Activity ({activity.length})
          </button>
        </div>

        {tab === 'details' && (
          <div className="detail-section">
            <div className="detail-block">
              <h3>Assignees</h3>
              <div className="chip-list">
                {members.length === 0 && <p className="detail-empty">No team members yet — add some below.</p>}
                {members.map((m) => (
                  <button
                    key={m.id}
                    className={`chip ${assigneeIds.includes(m.id) ? 'chip--active' : ''}`}
                    style={{ borderColor: m.color, color: assigneeIds.includes(m.id) ? '#fff' : m.color, background: assigneeIds.includes(m.id) ? m.color : 'transparent' }}
                    onClick={() => toggleAssignee(m.id)}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="detail-block">
              <h3>Labels</h3>
              <div className="chip-list">
                {labels.length === 0 && <p className="detail-empty">No labels yet — add some below.</p>}
                {labels.map((l) => (
                  <button
                    key={l.id}
                    className={`chip ${labelIds.includes(l.id) ? 'chip--active' : ''}`}
                    style={{ borderColor: l.color, color: labelIds.includes(l.id) ? '#fff' : l.color, background: labelIds.includes(l.id) ? l.color : 'transparent' }}
                    onClick={() => toggleLabel(l.id)}
                  >
                    {l.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="detail-block">
              <h3>Comments</h3>
              <div className="comment-list">
                {comments.length === 0 && <p className="detail-empty">No comments yet.</p>}
                {comments.map((c) => (
                  <div key={c.id} className="comment">
                    <p className="comment__content">{c.content}</p>
                    <span className="comment__time">{timeAgo(c.created_at)}</span>
                  </div>
                ))}
              </div>
              <div className="comment-input">
                <input
                  type="text"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                />
                <button className="btn btn--primary" onClick={handleAddComment}>Post</button>
              </div>
            </div>
          </div>
        )}

        {tab === 'activity' && (
          <div className="detail-section">
            {activity.length === 0 && <p className="detail-empty">No activity yet.</p>}
            <div className="activity-list">
              {activity.map((a) => (
                <div key={a.id} className="activity-item">
                  <span className="activity-dot" />
                  <div>
                    <p className="activity-desc">{a.description}</p>
                    <span className="activity-time">{timeAgo(a.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}