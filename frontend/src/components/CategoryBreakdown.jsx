import React, { useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useStore } from '../services/store';
import './CategoryBreakdown.css';

const COLORS = {
  needs: '#4CAF50',
  wants: '#FF9800',
  movie: '#9C27B0',
  cigarette: '#FF5722',
  swiggy: '#E91E63',
  grocery: '#2196F3',
  vegetables: '#4CAF50',
  utilities: '#607D8B',
  rent: '#455A64',
  transport: '#3F51B5',
  healthcare: '#00BCD4',
  clothing: '#009688',
  entertainment: '#FFC107',
  dining: '#FF6F00',
  uncategorized: '#9E9E9E',
};

export default function CategoryBreakdown() {
  const { categories, fetchCategories, summary } = useStore();

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  if (!categories) {
    return <div className="category-container">Loading categories...</div>;
  }

  const { by_category, by_tag } = categories;

  // Prepare pie chart data
  const pieData = [
    { name: 'Needs', value: by_category.needs?.amount || 0 },
    { name: 'Wants', value: by_category.wants?.amount || 0 },
  ].filter((item) => item.value > 0);

  // Prepare bar chart data for tags
  const barData = Object.entries(by_tag).map(([tag, data]) => ({
    name: tag.charAt(0).toUpperCase() + tag.slice(1),
    amount: data.amount,
    percentage: data.percentage,
  }));

  const totalSpent = (by_category.needs?.amount || 0) + (by_category.wants?.amount || 0);

  return (
    <div className="category-container">
      <h2>Spending Breakdown</h2>

      {summary && (
        <div className="summary-stats">
          <div className="stat-card">
            <span className="stat-label">Total Spent</span>
            <span className="stat-value">₹{totalSpent?.toFixed(2)}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Needs vs Wants Ratio</span>
            <span className="stat-value">
              {((by_category.needs?.percentage || 0) / (by_category.wants?.percentage || 100) * 100).toFixed(0)}% :
              {(by_category.wants?.percentage || 0).toFixed(0)}%
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Transactions</span>
            <span className="stat-value">{summary.expense_count || 0}</span>
          </div>
        </div>
      )}

      <div className="charts-grid">
        <div className="chart-container">
          <h3>Needs vs Wants Distribution</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  <Cell fill={COLORS.needs} />
                  <Cell fill={COLORS.wants} />
                </Pie>
                <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p>No spending data available</p>
          )}

          <div className="category-breakdown">
            <div className="breakdown-item">
              <span className="category-name needs">Needs</span>
              <span className="category-amount">
                ₹{(by_category.needs?.amount || 0).toFixed(2)}
              </span>
              <span className="category-percentage">
                {(by_category.needs?.percentage || 0).toFixed(1)}%
              </span>
            </div>
            <div className="breakdown-item">
              <span className="category-name wants">Wants</span>
              <span className="category-amount">
                ₹{(by_category.wants?.amount || 0).toFixed(2)}
              </span>
              <span className="category-percentage">
                {(by_category.wants?.percentage || 0).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div className="chart-container">
          <h3>Spending by Tag</h3>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis label={{ value: 'Amount (₹)', angle: -90, position: 'insideLeft' }} />
                <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
                <Bar dataKey="amount" fill="#2196F3" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p>No spending data available</p>
          )}
        </div>
      </div>

      <div className="tag-details">
        <h3>Tag Breakdown</h3>
        <div className="tag-list">
          {barData.map((tag) => (
            <div key={tag.name} className="tag-item">
              <div className="tag-info">
                <span className="tag-name">{tag.name}</span>
                <span className="tag-amount">₹{tag.amount.toFixed(2)}</span>
              </div>
              <div className="tag-bar">
                <div
                  className="tag-bar-fill"
                  style={{
                    width: `${tag.percentage}%`,
                    backgroundColor: COLORS[tag.name.toLowerCase()] || '#2196F3',
                  }}
                />
                <span className="tag-percentage">{tag.percentage.toFixed(1)}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
