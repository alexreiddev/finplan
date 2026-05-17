import React, { useState } from 'react';
import { useStore } from '../services/store';
import './BudgetInput.css';

export default function BudgetInput() {
  const { salary, current_cash, setBudget, loading } = useStore();
  const [formData, setFormData] = useState({
    salary: salary || '',
    current_cash: current_cash || '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const sal = parseFloat(formData.salary);
    const cash = parseFloat(formData.current_cash);

    if (sal > 0 && cash > 0) {
      try {
        await setBudget(sal, cash);
        alert('Budget set successfully!');
      } catch (error) {
        alert(`Error: ${error.message}`);
      }
    } else {
      alert('Please enter valid positive amounts');
    }
  };

  return (
    <div className="budget-input-container">
      <h2>Set Your Budget</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="salary">Monthly Salary (₹)</label>
          <input
            type="number"
            id="salary"
            name="salary"
            value={formData.salary}
            onChange={handleChange}
            placeholder="Enter your monthly salary"
            step="100"
            min="0"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="current_cash">Current Cash in Hand (₹)</label>
          <input
            type="number"
            id="current_cash"
            name="current_cash"
            value={formData.current_cash}
            onChange={handleChange}
            placeholder="Enter your current cash balance"
            step="100"
            min="0"
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Setting...' : 'Set Budget'}
        </button>
      </form>

      {salary > 0 && current_cash > 0 && (
        <div className="budget-summary">
          <h3>Current Budget</h3>
          <p>Monthly Salary: ₹{salary?.toLocaleString()}</p>
          <p>Cash in Hand: ₹{current_cash?.toLocaleString()}</p>
        </div>
      )}
    </div>
  );
}
