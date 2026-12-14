import axios from 'axios';

const API_BASE = 'http://localhost:5001/api/expenses';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getExpenses = (params) => api.get('', { params });
export const createExpense = (expense) => api.post('', expense);
export const updateExpense = (id, expense) => api.put(`/${id}`, expense);
export const deleteExpense = (id) => api.delete(`/${id}`);