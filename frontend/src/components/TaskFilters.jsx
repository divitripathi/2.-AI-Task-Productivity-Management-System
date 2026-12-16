import { ArrowUpDown, RotateCcw, Search } from 'lucide-react';

export function TaskFilters({ filters, categories, onChange, onReset }) {
  const hasActiveFilters =
    filters.search ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.category !== 'All' ||
    filters.sortBy !== 'createdAt' ||
    filters.order !== 'desc';

  return (
    <section className="filters-card" aria-label="Search and filter tasks">
      <div className="search-field">
        <Search size={16} className="search-icon" />
        <input
          type="search"
          placeholder="Search tasks by title, description, or category..."
          value={filters.search}
          onChange={(e) => onChange('search', e.target.value)}
          aria-label="Search tasks"
        />
      </div>

      <div className="filters-row">
        <label className="filter-group">
          <span>Status</span>
          <select
            value={filters.status}
            onChange={(e) => onChange('status', e.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </label>

        <label className="filter-group">
          <span>Priority</span>
          <select
            value={filters.priority}
            onChange={(e) => onChange('priority', e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </label>

        <label className="filter-group">
          <span>Category</span>
          <select
            value={filters.category}
            onChange={(e) => onChange('category', e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-group">
          <span>Sort By</span>
          <select
            value={filters.sortBy}
            onChange={(e) => onChange('sortBy', e.target.value)}
            aria-label="Sort tasks by"
          >
            <option value="createdAt">Created Date</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
          </select>
        </label>

        <button
          type="button"
          className="btn btn-secondary btn-sm sort-order-btn"
          onClick={() => onChange('order', filters.order === 'asc' ? 'desc' : 'asc')}
          title="Toggle sort order"
        >
          <ArrowUpDown size={15} />
          <span>{filters.order === 'asc' ? 'Ascending' : 'Descending'}</span>
        </button>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onReset}
          >
            <RotateCcw size={15} />
            <span>Reset</span>
          </button>
        )}
      </div>
    </section>
  );
}

