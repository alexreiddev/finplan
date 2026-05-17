import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const expenseAPI = {
  // Expense endpoints
  addExpense: (amount, tag, description = '') =>
    api.post('/expenses', { amount, tag, description }),

  getExpenses: () =>
    api.get('/expenses'),

  deleteExpense: (index) =>
    api.delete(`/expenses/${index}`),

  // Budget endpoints
  setBudget: (salary, current_cash) =>
    api.post('/budget', { salary, current_cash }),

  getBudget: () =>
    api.get('/budget'),

  // Summary & Analysis
  getSummary: () =>
    api.get('/summary'),

  getTimeline: (days = 90) =>
    api.get('/timeline', { params: { days } }),

  getCategories: () =>
    api.get('/categories'),

  // Configuration
  getConfig: () =>
    api.get('/config'),

  updateCategories: (categories) =>
    api.post('/config/categories', { categories }),

  // Export
  exportCSV: () =>
    api.get('/export/csv'),

  exportReport: () =>
    api.get('/export/report'),

  // Health
  health: () =>
    api.get('/health'),
};

export default api;
