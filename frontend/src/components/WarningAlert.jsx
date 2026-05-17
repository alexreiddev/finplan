import React from 'react';
import { useStore } from '../services/store';
import './WarningAlert.css';

export default function WarningAlert() {
  const { summary } = useStore();

  if (!summary || !summary.warnings || summary.warnings.length === 0) {
    return null;
  }

  const getSeverityClass = (severity) => {
    switch (severity) {
      case 'critical':
        return 'severity-critical';
      case 'warning':
        return 'severity-warning';
      case 'info':
        return 'severity-info';
      default:
        return '';
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'low_cash_warning':
        return '⏰';
      case 'high_burn_rate':
        return '📉';
      case 'high_wants_ratio':
        return '💸';
      default:
        return '⚠️';
    }
  };

  return (
    <div className="warning-container">
      <h3>Financial Alerts</h3>
      <div className="alerts-list">
        {summary.warnings.map((warning, index) => (
          <div
            key={index}
            className={`alert-item ${getSeverityClass(warning.severity)}`}
          >
            <span className="alert-icon">{getIcon(warning.type)}</span>
            <div className="alert-content">
              <p className="alert-message">{warning.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
