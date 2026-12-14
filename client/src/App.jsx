import { useCallback, useEffect, useState } from 'react';
import { getExpenses, createExpense, updateExpense, deleteExpense } from './services/api';
import DashboardSummary from './components/DashboardSummary';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getExpenses();
      setExpenses(res.data?.data || []);
    } catch (err) {
      setError('Failed to load expenses. Is the backend running on port 5001?');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleSave = async (payload) => {
    setSubmitting(true);
    setError(null);
    try {
      if (editingExpense) {
        await updateExpense(editingExpense._id || editingExpense.id, payload);
      } else {
        await createExpense(payload);
      }
      setEditingExpense(null);
      await fetchExpenses();
    } catch (err) {
      const message = err.response?.data?.message || 'Something went wrong while saving the expense.';
      setError(message);
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (expense) => {
    const id = expense._id || expense.id;
    setDeletingId(id);
    setError(null);
    try {
      await deleteExpense(id);
      if (editingExpense && (editingExpense._id || editingExpense.id) === id) {
        setEditingExpense(null);
      }
      await fetchExpenses();
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete the expense.';
      setError(message);
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (expense) => setEditingExpense(expense);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Personal Expense Tracker</h1>
        <p>Track your spending in one place.</p>
      </header>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          <button type="button" className="alert-dismiss" onClick={() => setError(null)} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}

      <main className="app-main">
        {loading ? (
          <div className="loading-state" role="status">
            <div className="loading-spinner" />
            <span>Loading expenses…</span>
          </div>
        ) : (
          <>
            <DashboardSummary expenses={expenses} />

            <ExpenseForm
              key={editingExpense ? editingExpense._id || editingExpense.id : 'new'}
              onSubmit={handleSave}
              editingExpense={editingExpense}
              onCancel={() => setEditingExpense(null)}
              isSubmitting={submitting}
            />

            <ExpenseList
              expenses={expenses}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isDeletingId={deletingId}
            />
          </>
        )}
      </main>

      <footer className="app-footer">Personal Expense Tracker · Backend API at localhost:5001</footer>
    </div>
  );
}
