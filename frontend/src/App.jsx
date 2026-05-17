import React, { useEffect, useState } from 'react';
import { useStore } from './services/store';
import BudgetInput from './components/BudgetInput';
import ExpenseInput from './components/ExpenseInput';
import CashTimeline from './components/CashTimeline';
import CategoryBreakdown from './components/CategoryBreakdown';
import WarningAlert from './components/WarningAlert';
import ExpensesList from './components/ExpensesList';
import './App.css';

function App() {
  const { fetchExpenses, fetchConfig, error, clearError, salary } = useStore();
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    fetchConfig();
    fetchExpenses();
  }, [fetchConfig, fetchExpenses]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">💰 Financial Planner</h1>
          <p className="app-subtitle">Track expenses and predict your cash runway</p>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={clearError}>✕</button>
        </div>
      )}

      <div className="app-container">
        <nav className="tab-navigation">
          <button
            className={`tab-button ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            📊 Dashboard
          </button>
          <button
            className={`tab-button ${activeTab === 'input' ? 'active' : ''}`}
            onClick={() => setActiveTab('input')}
          >
            ➕ Add Expense
          </button>
          <button
            className={`tab-button ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            📝 History
          </button>
          <button
            className={`tab-button ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            📈 Analytics
          </button>
        </nav>

        <main className="app-content">
          {activeTab === 'dashboard' && (
            <div className="tab-content">
              <BudgetInput />
              {salary > 0 && (
                <>
                  <WarningAlert />
                  <CashTimeline />
                </>
              )}
            </div>
          )}

          {activeTab === 'input' && (
            <div className="tab-content">
              <ExpenseInput />
              {salary > 0 && <ExpensesList />}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="tab-content">
              <ExpensesList />
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="tab-content">
              {salary > 0 ? (
                <CategoryBreakdown />
              ) : (
                <div className="empty-state">
                  <h2>Set your budget to view analytics</h2>
                  <p>Go to the Dashboard tab and enter your salary and cash balance.</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <footer className="app-footer">
        <p>&copy; 2026 Financial Planner • Predict and manage your cash runway</p>
      </footer>
    </div>
  );
}

export default App;
