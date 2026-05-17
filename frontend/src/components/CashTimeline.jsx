import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useStore } from '../services/store';
import './CashTimeline.css';

export default function CashTimeline() {
  const { timeline, fetchTimeline, summary } = useStore();
  const [days, setDays] = useState(90);

  useEffect(() => {
    fetchTimeline(days);
  }, [days, fetchTimeline]);

  const handleDaysChange = (e) => {
    setDays(parseInt(e.target.value));
  };

  if (!timeline || timeline.length === 0) {
    return (
      <div className="timeline-container">
        <h2>Cash Projection Timeline</h2>
        <p>Add budget and expenses to see your cash depletion timeline.</p>
      </div>
    );
  }

  const expiryDay = timeline.findIndex((point) => point.cash <= 0);

  return (
    <div className="timeline-container">
      <h2>Cash Depletion Timeline</h2>

      {summary && (
        <div className="expiry-info">
          <div className="info-card">
            <span className="label">Days to Expiry:</span>
            <span className="value critical">
              {summary.expiry?.days_to_expiry || '∞'} days
            </span>
          </div>
          <div className="info-card">
            <span className="label">Expiry Date:</span>
            <span className="value critical">
              {summary.expiry?.expiry_date || 'Never'}
            </span>
          </div>
          <div className="info-card">
            <span className="label">Daily Burn Rate:</span>
            <span className="value">
              ₹{summary.daily_burn_rate?.toFixed(2) || 0}
            </span>
          </div>
        </div>
      )}

      <div className="timeline-controls">
        <label htmlFor="days-select">Project for: </label>
        <select id="days-select" value={days} onChange={handleDaysChange}>
          <option value={30}>30 days</option>
          <option value={60}>60 days</option>
          <option value={90}>90 days</option>
          <option value={180}>180 days</option>
          <option value={365}>1 year</option>
        </select>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={timeline}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="day"
            label={{ value: 'Days', position: 'insideBottomRight', offset: -5 }}
          />
          <YAxis
            label={{ value: 'Cash (₹)', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip
            formatter={(value) => `₹${value.toFixed(2)}`}
            labelFormatter={(label) => `Day ${label}`}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="cash"
            stroke="#2196F3"
            dot={false}
            isAnimationActive={true}
            name="Cash Balance"
          />
        </LineChart>
      </ResponsiveContainer>

      {expiryDay > 0 && (
        <div className="warning-box">
          <h4>⚠️ Cash will expire on Day {expiryDay}</h4>
          <p>Adjust your spending habits or increase income to extend your runway.</p>
        </div>
      )}
    </div>
  );
}
