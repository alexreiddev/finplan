import React, { useEffect, useState } from 'react';
import { useStore } from '../services/store';
import './ExpensesList.css';

export default function ExpensesList() {
  const { expenses, fetchExpenses, deleteExpense, loading } = useStore();
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const sortedExpenses = [...expenses].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.date) - new Date(a.date);
    } else if (sortBy === 'amount') {
      return b.amount - a.amount;
    } else if (sortBy === 'tag') {
      return a.tag.localeCompare(b.tag);
    }
    return 0;
  });

  const handleDelete = async (index) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await deleteExpense(index);
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    }
  };

  if (!expenses || expenses.length === 0) {
    return (
      <div className="expenses-container">
        <h2>Expense History</h2>
        <p className="empty-message">No expenses recorded yet. Add an expense to get started!</p>
      </div>
    );
  }

  const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <div className="expenses-container">
      <div className="expenses-header">
        <h2>Expense History</h2>
        <div className="expenses-stats">
          <span className="stat">
            Total Spent: <strong>₹{totalAmount.toFixed(2)}</strong>
          </span>
          <span className="stat">
            Transactions: <strong>{expenses.length}</strong>
          </span>
        </div>
      </div>

      <div className="expenses-controls">
        <label htmlFor="sort-select">Sort by: </label>
        <select id="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="date">Date (Newest)</option>
          <option value="amount">Amount (Highest)</option>
          <option value="tag">Category</option>
        </select>
      </div>

      <div className="expenses-table">
        <div className="table-header">
          <div className="col-date">Date</div>
          <div className="col-tag">Category</div>
          <div className="col-description">Description</div>
          <div className="col-amount">Amount</div>
          <div className="col-actions">Actions</div>
        </div>

        <div className="table-body">
          {sortedExpenses.map((expense, index) => (
            <div key={index} className="table-row">
              <div className="col-date">
                {new Date(expense.date).toLocaleDateString('en-IN')}
              </div>
              <div className="col-tag">
                <span className="tag-badge">{expense.tag}</span>
              </div>
              <div className="col-description">
                {expense.description || '-'}
              </div>
              <div className="col-amount">
                ₹{expense.amount.toFixed(2)}
              </div>
              <div className="col-actions">
                <button
                  className="btn-delete"
                  onClick={() => handleDelete(index)}
                  disabled={loading}
                  title="Delete this expense"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
