import React, { useState, useEffect } from 'react';
import { useStore } from '../services/store';
import './ExpenseInput.css';

export default function ExpenseInput() {
  const { addExpense, loading, config, fetchConfig, salary } = useStore();
  const [formData, setFormData] = useState({
    amount: '',
    tag: 'grocery',
    description: '',
  });

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amount = parseFloat(formData.amount);

    if (!salary) {
      alert('Please set your budget first!');
      return;
    }

    if (amount > 0) {
      try {
        await addExpense(amount, formData.tag, formData.description);
        setFormData({ amount: '', tag: 'grocery', description: '' });
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    } else {
      alert('Please enter a valid amount');
    }
  };

  const tags = config?.available_tags || Object.keys(config?.default_categories || {});

  return (
    <div className="expense-input-container">
      <h2>Add Expense</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="amount">Amount (₹)</label>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="Enter expense amount"
            step="10"
            min="0"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="tag">Category</label>
          <select
            id="tag"
            name="tag"
            value={formData.tag}
            onChange={handleChange}
            required
          >
            {tags.map((tag) => (
              <option key={tag} value={tag}>
                {tag.charAt(0).toUpperCase() + tag.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="description">Description (Optional)</label>
          <input
            type="text"
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Add notes about this expense"
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Adding...' : 'Add Expense'}
        </button>
      </form>

      <div className="quick-tags">
        <h4>Quick Tags</h4>
        <div className="tag-buttons">
          {['movie', 'swiggy', 'grocery', 'cigarette', 'vegetables', 'utilities'].map(
            (tag) => (
              <button
                key={tag}
                className={`quick-tag ${formData.tag === tag ? 'active' : ''}`}
                onClick={() => setFormData((prev) => ({ ...prev, tag }))}
              >
                {tag}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
