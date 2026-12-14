import { useMemo, useState } from 'react';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other'];

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function ExpenseList({ expenses = [], onEdit, onDelete, isDeletingId }) {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return expenses.filter((e) => {
      if (categoryFilter !== 'all' && e.category !== categoryFilter) return false;
      if (term && !(e.title || '').toLowerCase().includes(term)) return false;
      return true;
    });
  }, [expenses, categoryFilter, search]);

  return (
    <section className="expense-list card" aria-label="Expense list">
      <div className="list-toolbar">
        <div className="toolbar-controls">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <input
            type="search"
            placeholder="Search by title…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search expenses by title"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p className="muted-text">
            {expenses.length === 0
              ? 'No expenses yet. Add your first expense to get started.'
              : 'No expenses match the current filters.'}
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Date</th>
                <th className="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e._id || e.id}>
                  <td>{e.title}</td>
                  <td>
                    <span className={`badge badge-${(e.category || 'Other').toLowerCase()}`}>
                      {e.category || 'Other'}
                    </span>
                  </td>
                  <td className="amount-cell">${Number(e.amount || 0).toFixed(2)}</td>
                  <td>{formatDate(e.date)}</td>
                  <td className="actions-col">
                    <div className="row-actions">
                      {onEdit && (
                        <button
                          className="btn btn-small btn-primary"
                          onClick={() => onEdit(e)}
                          aria-label={`Edit ${e.title}`}
                        >
                          Edit
                        </button>
                      )}
                      {onDelete && (
                        <button
                          className="btn btn-small btn-danger"
                          onClick={() => onDelete(e)}
                          disabled={isDeletingId === (e._id || e.id)}
                          aria-label={`Delete ${e.title}`}
                        >
                          {isDeletingId === (e._id || e.id) ? 'Deleting…' : 'Delete'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default ExpenseList;