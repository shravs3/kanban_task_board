import { useState } from 'react'
import type { TeamMember, Label } from '../types/task'
import './ManageModal.css'

interface ManageModalProps {
  members: TeamMember[]
  labels: Label[]
  onAddMember: (name: string) => void
  onRemoveMember: (id: string) => void
  onAddLabel: (name: string) => void
  onRemoveLabel: (id: string) => void
  onClose: () => void
}

export function ManageModal({
  members, labels, onAddMember, onRemoveMember, onAddLabel, onRemoveLabel, onClose,
}: ManageModalProps) {
  const [memberName, setMemberName] = useState('')
  const [labelName, setLabelName] = useState('')

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2>Manage Team & Labels</h2>
          <button className="modal__close" onClick={onClose}>×</button>
        </div>

        <div className="modal__form">
          <div className="manage-block">
            <h3>Team Members</h3>
            <div className="manage-list">
              {members.map((m) => (
                <div key={m.id} className="manage-item">
                  <span className="manage-item__dot" style={{ background: m.color }} />
                  <span className="manage-item__name">{m.name}</span>
                  <button className="manage-item__remove" onClick={() => onRemoveMember(m.id)}>×</button>
                </div>
              ))}
              {members.length === 0 && <p className="detail-empty">No team members yet.</p>}
            </div>
            <div className="manage-add">
              <input
                type="text"
                placeholder="Member name"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && memberName.trim()) {
                    onAddMember(memberName.trim())
                    setMemberName('')
                  }
                }}
              />
              <button
                className="btn btn--primary"
                onClick={() => {
                  if (memberName.trim()) {
                    onAddMember(memberName.trim())
                    setMemberName('')
                  }
                }}
              >
                Add
              </button>
            </div>
          </div>

          <div className="manage-block">
            <h3>Labels</h3>
            <div className="manage-list">
              {labels.map((l) => (
                <div key={l.id} className="manage-item">
                  <span className="manage-item__dot" style={{ background: l.color }} />
                  <span className="manage-item__name">{l.name}</span>
                  <button className="manage-item__remove" onClick={() => onRemoveLabel(l.id)}>×</button>
                </div>
              ))}
              {labels.length === 0 && <p className="detail-empty">No labels yet.</p>}
            </div>
            <div className="manage-add">
              <input
                type="text"
                placeholder="Label name"
                value={labelName}
                onChange={(e) => setLabelName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && labelName.trim()) {
                    onAddLabel(labelName.trim())
                    setLabelName('')
                  }
                }}
              />
              <button
                className="btn btn--primary"
                onClick={() => {
                  if (labelName.trim()) {
                    onAddLabel(labelName.trim())
                    setLabelName('')
                  }
                }}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}