import { CheckCircle2, Clock, ListTodo, Loader } from 'lucide-react';

export function StatsSummary({ stats }) {
  const { total = 0, pending = 0, inProgress = 0, completed = 0, completionRate = 0 } = stats || {};

  const cards = [
    { label: 'Total Tasks', value: total, icon: ListTodo, tone: 'total' },
    { label: 'Pending', value: pending, icon: Clock, tone: 'pending' },
    { label: 'In Progress', value: inProgress, icon: Loader, tone: 'progress' },
    { label: 'Completed', value: completed, icon: CheckCircle2, tone: 'completed' },
  ];

  return (
    <section className="stats-section" aria-label="Task statistics">
      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`stat-card stat-${card.tone}`}>
              <div className="stat-header">
                <span className="stat-label">{card.label}</span>
                <Icon size={18} className="stat-icon" />
              </div>
              <strong className="stat-value">{card.value}</strong>
            </div>
          );
        })}
      </div>

      <div className="progress-card">
        <div className="progress-header">
          <span className="progress-title">Overall Productivity Progress</span>
          <span className="progress-percent">
            {completed} of {total} completed ({completionRate}%)
          </span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="progress-fill" style={{ width: `${completionRate}%` }} />
        </div>
      </div>
    </section>
  );
}

