import { useState } from 'react';
import { CalendarClock, FileText, ListChecks, PlusCircle, Sparkles } from 'lucide-react';
import { generateBreakdown, generateDescription, generatePlan } from '../services/aiService';
import { AlertBanner } from './AlertBanner';
import { LoadingSpinner } from './LoadingSpinner';

export function AIAssistantPanel({ tasks = [], onCreateTaskFromAI }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [loadingMode, setLoadingMode] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  function handleSelectExistingTask(e) {
    const selectedId = e.target.value;
    if (!selectedId) return;
    const task = tasks.find((item) => item._id === selectedId);
    if (!task) return;

    setTitle(task.title);
    setCategory(task.category || 'General');
    setPriority(task.priority || 'Medium');
    setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '');
    setError('');
  }

  async function runAI(mode) {
    if (!title.trim()) {
      setError('Please enter a short task title or pick an existing task.');
      return;
    }

    setError('');
    setLoadingMode(mode);

    try {
      const payload = {
        title: title.trim(),
        category,
        priority,
        dueDate: dueDate || undefined,
      };

      if (mode === 'description') {
        const data = await generateDescription(payload);
        setResult({
          mode,
          title: payload.title,
          source: data.source,
          notice: data.notice,
          description: data.description,
        });
      } else if (mode === 'breakdown') {
        const data = await generateBreakdown(payload);
        setResult({
          mode,
          title: payload.title,
          source: data.source,
          notice: data.notice,
          steps: data.steps,
        });
      } else {
        const data = await generatePlan(payload);
        setResult({
          mode,
          title: payload.title,
          source: data.source,
          notice: data.notice,
          plan: data.plan,
        });
      }
    } catch (err) {
      setError(err.message || 'AI request failed. Please try again.');
    } finally {
      setLoadingMode('');
    }
  }

  function handleUseAsTask() {
    if (!result) return;

    const draft = {
      title: result.title,
      category,
      priority,
      dueDate: dueDate || null,
      description:
        result.description ||
        result.plan?.summary ||
        '',
      steps: Array.isArray(result.steps)
        ? result.steps.map((text) => ({ text, done: false }))
        : [],
    };

    onCreateTaskFromAI(draft);
  }

  return (
    <aside className="ai-panel" aria-label="AI Productivity Assistant">
      <div className="ai-panel-header">
        <div className="ai-title-group">
          <span className="ai-icon-wrap">
            <Sparkles size={18} />
          </span>
          <div>
            <h2>AI Productivity Assistant</h2>
            <p>Draft descriptions, break down big tasks, or plan execution.</p>
          </div>
        </div>
      </div>

      {error && <AlertBanner type="error" message={error} onClose={() => setError('')} />}

      <div className="ai-form">
        {tasks.length > 0 && (
          <label className="form-field">
            <span>Or load an existing task</span>
            <select defaultValue="" onChange={handleSelectExistingTask}>
              <option value="">-- Choose a task to analyze --</option>
              {tasks.map((task) => (
                <option key={task._id} value={task._id}>
                  {task.title}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="form-field">
          <span>Task Title</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Prepare quarterly product launch"
            maxLength={150}
          />
        </label>

        <div className="ai-mini-grid">
          <label className="form-field">
            <span>Category</span>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Work"
            />
          </label>
          <label className="form-field">
            <span>Priority</span>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </label>
        </div>

        <label className="form-field">
          <span>Target Due Date (optional)</span>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </label>

        <div className="ai-action-buttons">
          <button
            type="button"
            className="btn btn-ai"
            onClick={() => runAI('description')}
            disabled={Boolean(loadingMode)}
          >
            <FileText size={15} />
            <span>Generate Description</span>
          </button>

          <button
            type="button"
            className="btn btn-ai"
            onClick={() => runAI('breakdown')}
            disabled={Boolean(loadingMode)}
          >
            <ListChecks size={15} />
            <span>Break Into Steps</span>
          </button>

          <button
            type="button"
            className="btn btn-ai"
            onClick={() => runAI('plan')}
            disabled={Boolean(loadingMode)}
          >
            <CalendarClock size={15} />
            <span>Suggest Task Plan</span>
          </button>
        </div>
      </div>

      {loadingMode && <LoadingSpinner label="Generating AI suggestions..." />}

      {!loadingMode && result && (
        <div className="ai-result-card">
          <div className="ai-result-header">
            <span className="ai-result-heading">
              {result.mode === 'description' && 'Suggested Description'}
              {result.mode === 'breakdown' && 'Actionable Steps'}
              {result.mode === 'plan' && 'Practical Task Plan'}
            </span>
            <span className="ai-source-pill">
              {result.source === 'external' ? 'External AI' : 'Mock AI'}
            </span>
          </div>

          {result.notice && <p className="ai-notice">{result.notice}</p>}

          {result.description && <p className="ai-description-output">{result.description}</p>}

          {result.steps && (
            <ol className="ai-steps-output">
              {result.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
          )}

          {result.plan && (
            <div className="ai-plan-output">
              <p className="ai-plan-summary">{result.plan.summary}</p>
              {result.plan.phases?.map((phase, idx) => (
                <div key={idx} className="ai-plan-phase">
                  <strong>{phase.phase}</strong>
                  <ul>
                    {phase.actions?.map((action, actionIdx) => (
                      <li key={actionIdx}>{action}</li>
                    ))}
                  </ul>
                </div>
              ))}
              {result.plan.tips?.length > 0 && (
                <div className="ai-plan-tips">
                  <strong>Tips:</strong>
                  <ul>
                    {result.plan.tips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary btn-sm ai-use-btn"
            onClick={handleUseAsTask}
          >
            <PlusCircle size={15} />
            <span>Create Task from Suggestion</span>
          </button>
        </div>
      )}
    </aside>
  );
}

