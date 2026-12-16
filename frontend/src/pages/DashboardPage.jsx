import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Plus } from 'lucide-react';
import { AIAssistantPanel } from '../components/AIAssistantPanel';
import { AlertBanner } from '../components/AlertBanner';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Navbar } from '../components/Navbar';
import { StatsSummary } from '../components/StatsSummary';
import { TaskCard } from '../components/TaskCard';
import { TaskFilters } from '../components/TaskFilters';
import { TaskFormModal } from '../components/TaskFormModal';
import { createTask, deleteTask, getTasks, updateTask } from '../services/taskService';

const INITIAL_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  category: 'All',
  sortBy: 'createdAt',
  order: 'desc',
};

export function DashboardPage() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    completionRate: 0,
  });
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const loadTasks = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const data = await getTasks(activeFilters);
      setTasks(data.tasks || []);
      setStats(
        data.stats || {
          total: 0,
          pending: 0,
          inProgress: 0,
          completed: 0,
          completionRate: 0,
        }
      );
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadTasks(filters);
    }, filters.search ? 250 : 0);

    return () => clearTimeout(timer);
  }, [filters, loadTasks]);

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(''), 4000);
    return () => clearTimeout(timer);
  }, [success]);

  function handleFilterChange(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
  }

  function openCreateModal(prefill = null) {
    setEditingTask(prefill);
    setModalOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  async function handleSaveTask(payload) {
    if (editingTask?._id) {
      await updateTask(editingTask._id, payload);
      setSuccess('Task updated successfully.');
    } else {
      await createTask(payload);
      setSuccess('Task created successfully.');
    }
    await loadTasks(filters);
  }

  async function handleDeleteTask(taskId) {
    setError('');
    try {
      await deleteTask(taskId);
      setSuccess('Task deleted.');
      await loadTasks(filters);
    } catch (err) {
      setError(err.message || 'Could not delete task.');
    }
  }

  async function handleQuickStatusChange(taskId, newStatus) {
    setError('');
    try {
      await updateTask(taskId, { status: newStatus });
      setSuccess(`Task marked as ${newStatus}.`);
      await loadTasks(filters);
    } catch (err) {
      setError(err.message || 'Could not update task status.');
    }
  }

  async function handleToggleStep(task, stepIndex) {
    setError('');
    const updatedSteps = task.steps.map((step, idx) =>
      idx === stepIndex ? { text: step.text, done: !step.done } : { text: step.text, done: step.done }
    );

    try {
      await updateTask(task._id, { steps: updatedSteps });
      await loadTasks(filters);
    } catch (err) {
      setError(err.message || 'Could not update step.');
    }
  }

  const hasFiltersApplied =
    Boolean(filters.search) ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.category !== 'All';

  return (
    <div className="app-shell">
      <Navbar />

      <main className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <h1>My Productivity Dashboard</h1>
            <p>Organize priorities, track progress, and plan smarter with AI.</p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => openCreateModal(null)}
          >
            <Plus size={18} />
            <span>New Task</span>
          </button>
        </div>

        {error && <AlertBanner type="error" message={error} onClose={() => setError('')} />}
        {success && (
          <AlertBanner type="success" message={success} onClose={() => setSuccess('')} />
        )}

        <StatsSummary stats={stats} />

        <div className="dashboard-layout">
          <div className="tasks-column">
            <TaskFilters
              filters={filters}
              categories={categories}
              onChange={handleFilterChange}
              onReset={handleResetFilters}
            />

            {loading ? (
              <div className="panel-state">
                <LoadingSpinner label="Loading your tasks..." />
              </div>
            ) : tasks.length === 0 ? (
              <div className="empty-state">
                <ClipboardList size={40} className="empty-icon" />
                <h3>
                  {hasFiltersApplied
                    ? 'No tasks match your filters'
                    : 'You have no tasks yet'}
                </h3>
                <p>
                  {hasFiltersApplied
                    ? 'Try clearing your search or changing the active filters.'
                    : 'Create your first task or use the AI Assistant to draft one.'}
                </p>
                {hasFiltersApplied ? (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleResetFilters}
                  >
                    Clear Filters
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => openCreateModal(null)}
                  >
                    <Plus size={16} />
                    <span>Create First Task</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="task-grid">
                {tasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={openEditModal}
                    onDelete={handleDeleteTask}
                    onStatusChange={handleQuickStatusChange}
                    onToggleStep={handleToggleStep}
                  />
                ))}
              </div>
            )}
          </div>

          <AIAssistantPanel
            tasks={tasks}
            onCreateTaskFromAI={(draft) => openCreateModal(draft)}
          />
        </div>
      </main>

      <TaskFormModal
        isOpen={modalOpen}
        initialTask={editingTask}
        existingCategories={categories}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
      />
    </div>
  );
}

