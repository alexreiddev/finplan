import create from 'zustand';
import { expenseAPI } from './api';

export const useStore = create((set, get) => ({
  // Budget state
  salary: 0,
  current_cash: 0,

  // Expenses
  expenses: [],
  config: {},

  // Analysis
  summary: null,
  timeline: [],
  categories: null,

  // Loading states
  loading: false,
  error: null,

  // Actions
  setBudget: async (salary, current_cash) => {
    set({ loading: true, error: null });
    try {
      const response = await expenseAPI.setBudget(salary, current_cash);
      set({
        salary,
        current_cash,
        loading: false,
      });
      await get().fetchSummary();
      return response.data;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  addExpense: async (amount, tag, description = '') => {
    set({ loading: true, error: null });
    try {
      const response = await expenseAPI.addExpense(amount, tag, description);
      await get().fetchExpenses();
      await get().fetchSummary();
      set({ loading: false });
      return response.data;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  fetchExpenses: async () => {
    try {
      const response = await expenseAPI.getExpenses();
      set({ expenses: response.data.expenses });
    } catch (error) {
      set({ error: error.message });
    }
  },

  fetchSummary: async () => {
    try {
      const response = await expenseAPI.getSummary();
      set({ summary: response.data });
    } catch (error) {
      set({ error: error.message });
    }
  },

  fetchTimeline: async (days = 90) => {
    try {
      const response = await expenseAPI.getTimeline(days);
      set({ timeline: response.data.timeline });
    } catch (error) {
      set({ error: error.message });
    }
  },

  fetchCategories: async () => {
    try {
      const response = await expenseAPI.getCategories();
      set({ categories: response.data });
    } catch (error) {
      set({ error: error.message });
    }
  },

  fetchConfig: async () => {
    try {
      const response = await expenseAPI.getConfig();
      set({ config: response.data });
    } catch (error) {
      set({ error: error.message });
    }
  },

  exportReport: async () => {
    try {
      const response = await expenseAPI.exportReport();
      return response.data;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteExpense: async (index) => {
    set({ loading: true, error: null });
    try {
      await expenseAPI.deleteExpense(index);
      await get().fetchExpenses();
      await get().fetchSummary();
      set({ loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
