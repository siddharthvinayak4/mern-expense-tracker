const Expense = require('../models/Expense');

// Helper: build a consistent response body
const send = (res, status, body) => res.status(status).json(body);

// GET /api/expenses
// Optional filters: ?category=Food & / ?month=2025-01
exports.getExpenses = async (req, res, next) => {
  try {
    const { category, month } = req.query;

    // Validate category if provided
    if (category && !['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other'].includes(category)) {
      return send(res, 400, { success: false, message: 'Invalid category value' });
    }

    // Validate month format if provided (YYYY-MM)
    if (month && !/^\d{4}-\d{2}$/.test(month)) {
      return send(res, 400, { success: false, message: 'Invalid month format, expected YYYY-MM' });
    }

    const filter = {};
    if (category) filter.category = category;
    if (month) {
      // Convert "2025-01" to a date range: first and last day of that month
      const startDate = new Date(`${month}-01T00:00:00Z`);
      const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 1, 0, 0, 0, 0);
      filter.date = { $gte: startDate, $lt: endDate };
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });
    return send(res, 200, { success: true, count: expenses.length, data: expenses });
  } catch (err) {
    next(err);
  }
};

// POST /api/expenses
exports.createExpense = async (req, res, next) => {
  try {
    const { title, amount, category, date, notes } = req.body;

    // Required fields
    if (!title || typeof title !== 'string' || !title.trim()) {
      return send(res, 400, { success: false, message: 'title is required' });
    }
    if (amount === undefined || amount === null || typeof amount !== 'number' || amount <= 0) {
      return send(res, 400, { success: false, message: 'amount must be a positive number' });
    }
    if (category !== undefined && !['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other'].includes(category)) {
      return send(res, 400, { success: false, message: 'Invalid category value' });
    }
    if (date !== undefined && (isNaN(new Date(date).getTime()) || typeof date !== 'string' && !(date instanceof Date))) {
      return send(res, 400, { success: false, message: 'Invalid date' });
    }

    const expense = await Expense.create({ title: title.trim(), amount, category, date, notes });
    return send(res, 201, { success: true, data: expense });
  } catch (err) {
    next(err);
  }
};

// PUT /api/expenses/:id
exports.updateExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Only allow safe updatable fields
    const allowed = ['title', 'amount', 'category', 'date', 'notes'];
    for (const key of Object.keys(updates)) {
      if (!allowed.includes(key)) {
        return send(res, 400, { success: false, message: `Invalid field: ${key}` });
      }
    }

    if (updates.title !== undefined && (typeof updates.title !== 'string' || !updates.title.trim())) {
      return send(res, 400, { success: false, message: 'title must be a non-empty string' });
    }
    if (updates.amount !== undefined && (typeof updates.amount !== 'number' || updates.amount <= 0)) {
      return send(res, 400, { success: false, message: 'amount must be a positive number' });
    }
    if (updates.category !== undefined && !['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other'].includes(updates.category)) {
      return send(res, 400, { success: false, message: 'Invalid category value' });
    }

    const expense = await Expense.findByIdAndUpdate(id, updates, { new: true });
    if (!expense) {
      return send(res, 404, { success: false, message: 'Expense not found' });
    }
    return send(res, 200, { success: true, data: expense });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/expenses/:id
exports.deleteExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    const expense = await Expense.findByIdAndDelete(id);
    if (!expense) {
      return send(res, 404, { success: false, message: 'Expense not found' });
    }
    return send(res, 200, { success: true, message: 'Expense deleted', data: { id: expense._id } });
  } catch (err) {
    next(err);
  }
};

// GET /api/expenses/summary
// Returns total, count and breakdown by month (and per category for the latest month)
exports.getSummary = async (req, res, next) => {
  try {
    const { category } = req.query;

    if (category && !['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other'].includes(category)) {
      return send(res, 400, { success: false, message: 'Invalid category value' });
    }

    const filter = {};
    if (category) filter.category = category;

    // Aggregate totals per month and overall
    const stats = await Expense.aggregate([
      { $match: filter },
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' } },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const byMonth = stats.map((s) => ({
      month: `${s._id.year}-${String(s._id.month).padStart(2, '0')}`,
      total: s.total,
      count: s.count,
    }));

    const overallTotal = stats.reduce((sum, s) => sum + s.total, 0);
    const overallCount = stats.reduce((sum, s) => sum + s.count, 0);

    return send(res, 200, {
      success: true,
      data: {
        overall: { total: overallTotal, count: overallCount },
        byMonth,
      },
    });
  } catch (err) {
    next(err);
  }
};
