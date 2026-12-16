import { useState } from 'react';
import { Calendar, Check, Pencil, Tag, Trash2 } from 'lucide-react';

function formatDueDate(dateValue) {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function isOverdue(dateValue, status) {
  if (!dateValue || status === 'Completed') return false;
  const due = new Date(dateValue);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
}

export function TaskCard({ task, onEdit, onDelete, onStatusChange, onToggleStep }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const formattedDue = formatDueDate(task.dueDate);
  const overdue = isOverdue(task.dueDate, task.status);
  const completedSteps = (task.steps || []).filter((step) => step.done).length;

  async function handleStatusSelect(e) {
    setBusy(true);
    try {
      await onStatusChange(task._id, e.target.value);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteConfirm() {
    setBusy(true);
    try {
      await onDelete(task._id);
    } finally {
      setBusy(false);
      setConfirmingDelete(false);
    }
  }

  return (
    <article className={`task-card ${task.status === 'Completed' ? 'task-completed' : ''}`}>
      <div className="task-card-top">
        <div className="task-badges">
          <span className={`badge priority-${task.priority.toLowerCase()}`}>
            {task.priority}
          </span>
          <span className={`badge status-${task.status.toLowerCase().replace(/\s+/g, '-')}`}>
            {task.status}
          </span>
          <span className="badge badge-category">
            <Tag size={12} />
            {task.category || 'General'}
          </span>
        </div>

        <div className="task-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit(task)}
            title="Edit task"
            aria-label={`Edit ${task.title}`}
            disabled={busy}
          >
            <Pencil size={16} />
          </button>

          {confirmingDelete ? (
            <div className="confirm-delete-group">
              <button
                type="button"
                className="btn btn-danger btn-xs"
                onClick={handleDeleteConfirm}
                disabled={busy}
              >
                Delete
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => setConfirmingDelete(false)}
                disabled={busy}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="icon-btn icon-btn-danger"
              onClick={() => setConfirmingDelete(true)}
              title="Delete task"
              aria-label={`Delete ${task.title}`}
              disabled={busy}
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      <h3 className="task-title">{task.title}</h3>

      {task.description && <p className="task-description">{task.description}</p>}

      {task.steps && task.steps.length > 0 && (
        <div className="task-steps">
          <span className="task-steps-label">
            Action steps ({completedSteps}/{task.steps.length})
          </span>
          <ul className="steps-checklist">
            {task.steps.map((step, index) => (
              <li key={step._id || index}>
                <button
                  type="button"
                  className={`step-item-btn ${step.done ? 'step-done' : ''}`}
                  onClick={() => onToggleStep(task, index)}
                  disabled={busy}
                >
                  <span className="step-checkbox">
                    {step.done && <Check size={12} />}
                  </span>
                  <span>{step.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="task-card-footer">
        <div className={`due-date ${overdue ? 'due-overdue' : ''}`}>
          <Calendar size={14} />
          <span>
            {formattedDue ? `${overdue ? 'Overdue: ' : 'Due '}${formattedDue}` : 'No due date'}
          </span>
        </div>

        <select
          className="quick-status-select"
          value={task.status}
          onChange={handleStatusSelect}
          disabled={busy}
          aria-label={`Change status for ${task.title}`}
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>
    </article>
  );
}

