import { useEffect, useState } from 'react';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other'];

const initialForm = () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return {
    title: '',
    amount: '',
    category: 'Other',
    date: `${yyyy}-${mm}-${dd}`,
    notes: '',
  };
};

function validate(form) {
  const errors = {};
  if (!form.title.trim()) {
    errors.title = 'Title is required.';
  }
  const amount = Number(form.amount);
  if (form.amount === '' || Number.isNaN(amount) || amount <= 0) {
    errors.amount = 'Amount must be a number greater than 0.';
  }
  if (!CATEGORIES.includes(form.category)) {
    errors.category = 'Please select a valid category.';
  }
  if (!form.date || Number.isNaN(new Date(form.date).getTime())) {
    errors.date = 'Please provide a valid date.';
  }
  return errors;
}

function formFromExpense(expense) {
  // expense.date comes back as ISO string from the API; take YYYY-MM-DD prefix
  const dateStr = (expense.date || new Date().toISOString()).slice(0, 10);
  return {
    title: expense.title || '',
    amount: String(expense.amount),
    category: expense.category || 'Other',
    date: dateStr,
    notes: expense.notes || '',
  };
}

function ExpenseForm({ onSubmit, editingExpense, onCancel, isSubmitting }) {
  const isEditing = Boolean(editingExpense);
  const [form, setForm] = useState(() => (editingExpense ? formFromExpense(editingExpense) : initialForm()));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingExpense) {
      setForm(formFromExpense(editingExpense));
      setErrors({});
    }
  }, [editingExpense]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }
    onSubmit({
      title: form.title.trim(),
      amount: Number(form.amount),
      category: form.category,
      date: form.date,
      notes: form.notes.trim() || undefined,
    });
  };

  const resetToInitial = () => {
    setForm(initialForm());
    setErrors({});
  };

  return (
    <section className="expense-form card" aria-label={isEditing ? 'Edit expense' : 'Add expense'}>
      <div className="form-header">
        <h2 className="section-title">{isEditing ? 'Edit Expense' : 'Add Expense'}</h2>
        {isEditing && onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <div className="form-field">
            <label htmlFor="title">Title *</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="e.g. Groceries at Market"
              value={form.title}
              onChange={handleChange}
              aria-invalid={Boolean(errors.title)}
            />
            {errors.title && <p className="field-error">{errors.title}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="amount">Amount ($) *</label>
            <input
              id="amount"
              name="amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.amount}
              onChange={handleChange}
              aria-invalid={Boolean(errors.amount)}
            />
            {errors.amount && <p className="field-error">{errors.amount}</p>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="category">Category *</label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              aria-invalid={Boolean(errors.category)}
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <p className="field-error">{errors.category}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="date">Date *</label>
            <input
              id="date"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              aria-invalid={Boolean(errors.date)}
            />
            {errors.date && <p className="field-error">{errors.date}</p>}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="notes">Notes <span className="muted-text">(optional)</span></label>
          <textarea
            id="notes"
            name="notes"
            rows="2"
            placeholder="Any additional details…"
            value={form.notes}
            onChange={handleChange}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : isEditing ? 'Save Changes' : 'Add Expense'}
          </button>
          {!isEditing && (
            <button type="button" className="btn btn-secondary" onClick={resetToInitial}>
              Clear
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

export default ExpenseForm;