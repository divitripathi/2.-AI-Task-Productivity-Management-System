import { useEffect, useState } from 'react';
import { ListPlus, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { generateBreakdown, generateDescription } from '../services/aiService';
import { AlertBanner } from './AlertBanner';

const DEFAULT_CATEGORIES = ['General', 'Work', 'Personal', 'Study', 'Development', 'Health'];

function formatDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function TaskFormModal({ isOpen, initialTask, existingCategories = [], onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('Pending');
  const [category, setCategory] = useState('General');
  const [dueDate, setDueDate] = useState('');
  const [steps, setSteps] = useState([]);
  const [newStepText, setNewStepText] = useState('');
  const [saving, setSaving] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiNotice, setAiNotice] = useState('');
  const [error, setError] = useState('');

  const isEditing = Boolean(initialTask?._id);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(initialTask?.title || '');
    setDescription(initialTask?.description || '');
    setPriority(initialTask?.priority || 'Medium');
    setStatus(initialTask?.status || 'Pending');
    setCategory(initialTask?.category || 'General');
    setDueDate(formatDateInput(initialTask?.dueDate));
    setSteps(
      Array.isArray(initialTask?.steps)
        ? initialTask.steps.map((step) => ({ text: step.text, done: Boolean(step.done) }))
        : []
    );
    setNewStepText('');
    setError('');
    setAiNotice('');
  }, [isOpen, initialTask]);

  if (!isOpen) return null;

  const categorySuggestions = [...new Set([...DEFAULT_CATEGORIES, ...existingCategories])];

  function handleAddStep() {
    if (!newStepText.trim()) return;
    setSteps((prev) => [...prev, { text: newStepText.trim(), done: false }]);
    setNewStepText('');
  }

  function handleRemoveStep(index) {
    setSteps((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleGenerateDescription() {
    if (!title.trim()) {
      setError('Enter a task title first so AI can generate a description.');
      return;
    }
    setError('');
    setAiNotice('');
    setAiBusy(true);
    try {
      const result = await generateDescription({ title: title.trim(), category, priority });
      setDescription(result.description);
      setAiNotice(
        result.notice ||
          (result.source === 'external'
            ? 'Description generated using external AI.'
            : 'Description generated using built-in mock AI.')
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setAiBusy(false);
    }
  }

  async function handleGenerateSteps() {
    if (!title.trim()) {
      setError('Enter a task title first so AI can break it into steps.');
      return;
    }
    setError('');
    setAiNotice('');
    setAiBusy(true);
    try {
      const result = await generateBreakdown({
        title: title.trim(),
        description: description.trim(),
        category,
      });
      const generated = result.steps.map((text) => ({ text, done: false }));
      setSteps(generated);
      setAiNotice(
        result.notice ||
          (result.source === 'external'
            ? 'Action steps generated using external AI.'
            : 'Action steps generated using built-in mock AI.')
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setAiBusy(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }

    setError('');
    setSaving(true);

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        category: category.trim() || 'General',
        dueDate: dueDate || null,
        steps: steps.filter((s) => s.text.trim()),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save task.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="task-modal-title">{isEditing ? 'Edit Task' : 'Create New Task'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <AlertBanner type="error" message={error} onClose={() => setError('')} />}
          {aiNotice && <AlertBanner type="info" message={aiNotice} onClose={() => setAiNotice('')} />}

          <label className="form-field">
            <span>Task Title *</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Build user authentication API"
              maxLength={150}
              required
            />
          </label>

          <div className="form-field">
            <div className="field-label-row">
              <span>Description</span>
              <button
                type="button"
                className="btn btn-ai btn-xs"
                onClick={handleGenerateDescription}
                disabled={aiBusy || saving}
              >
                <Sparkles size={13} />
                <span>{aiBusy ? 'Thinking...' : 'AI Generate Description'}</span>
              </button>
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details, context, or acceptance criteria..."
              maxLength={2000}
            />
          </div>

          <div className="form-grid-2">
            <label className="form-field">
              <span>Priority</span>
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </label>

            <label className="form-field">
              <span>Status</span>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </label>

            <label className="form-field">
              <span>Category</span>
              <input
                type="text"
                list="category-suggestions"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g., Work"
                maxLength={50}
              />
              <datalist id="category-suggestions">
                {categorySuggestions.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </label>

            <label className="form-field">
              <span>Due Date</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </label>
          </div>

          <div className="form-field">
            <div className="field-label-row">
              <span>Actionable Steps ({steps.length})</span>
              <button
                type="button"
                className="btn btn-ai btn-xs"
                onClick={handleGenerateSteps}
                disabled={aiBusy || saving}
              >
                <ListPlus size={13} />
                <span>{aiBusy ? 'Thinking...' : 'AI Break into Steps'}</span>
              </button>
            </div>

            <div className="step-input-row">
              <input
                type="text"
                value={newStepText}
                onChange={(e) => setNewStepText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddStep();
                  }
                }}
                placeholder="Add an actionable step..."
              />
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddStep}>
                <Plus size={15} />
                <span>Add</span>
              </button>
            </div>

            {steps.length > 0 && (
              <ul className="modal-steps-list">
                {steps.map((step, index) => (
                  <li key={index} className="modal-step-item">
                    <span>{step.text}</span>
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      onClick={() => handleRemoveStep(index)}
                      aria-label={`Remove step ${index + 1}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving || aiBusy}>
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

