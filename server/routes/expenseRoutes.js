const express = require('express');
const router = express.Router();

const {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getSummary,
} = require('../controllers/expenseController');

// Route order matters: /summary must be defined before /:id routes,
// but here the summary route is registered on GET /summary.

// GET /api/expenses — list with optional category/month filters
router.get('/', getExpenses);

// POST /api/expenses — create
router.post('/', createExpense);

// GET /api/expenses/summary
router.get('/summary', getSummary);

// PUT /api/expenses/:id
router.put('/:id', updateExpense);

// DELETE /api/expenses/:id
router.delete('/:id', deleteExpense);

module.exports = router;
