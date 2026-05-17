# 💰 Financial Planner - Cash Runway Predictor

A comprehensive financial planning tool that helps you track daily expenses and predict when your in-hand cash will expire based on your current spending rate.

## Features

- 📊 **Budget Management**: Set your monthly salary and current cash balance
- 💸 **Expense Tracking**: Log daily expenses with customizable categories
- 📈 **Cash Timeline Projection**: Visualize when your cash will run out
- 🏷️ **Category Classification**: Automatic categorization of expenses (Needs vs Wants)
- 📉 **Spending Analytics**: Detailed breakdown by category and tags
- ⚠️ **Financial Alerts**: Get warnings when spending patterns are unsustainable
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile
- 💾 **Data Persistence**: Stores expense history locally (with Google Sheets integration option)

## Tech Stack

### Backend
- **Framework**: Flask
- **Language**: Python
- **Database**: Local JSON (extensible to Google Sheets, Firebase)
- **Key Libraries**: pandas, matplotlib, google-api-python-client

### Frontend
- **Framework**: React 18
- **State Management**: Zustand
- **Charting**: Recharts
- **Styling**: CSS3 with responsive design

## Project Structure

```
finplan/
├── backend/
│   ├── app.py                          # Flask main app
│   ├── requirements.txt                 # Python dependencies
│   ├── routes/
│   │   └── api.py                      # API endpoints
│   └── services/
│       ├── financial_calculator.py     # Core calculation logic
│       └── sheets_service.py           # Google Sheets integration
├── frontend/
│   ├── package.json                    # npm dependencies
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.jsx                     # Main component
│       ├── components/                 # React components
│       │   ├── BudgetInput.jsx
│       │   ├── ExpenseInput.jsx
│       │   ├── CashTimeline.jsx
│       │   ├── CategoryBreakdown.jsx
│       │   ├── WarningAlert.jsx
│       │   └── ExpensesList.jsx
│       ├── services/
│       │   ├── api.js                  # API client
│       │   └── store.js                # Zustand store
│       └── index.js
├── .env.example                         # Environment variables template
├── .gitignore
└── README.md
```

## Quick Start

### Prerequisites

- Python 3.8+ (for backend)
- Node.js 16+ and npm (for frontend)
- Git

### Setup

#### 1. Clone the repository

```bash
git clone <repository-url>
cd finplan
```

#### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file from example
cp ../.env.example ../.env
```

#### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install
```

### Running the Application

#### Terminal 1 - Backend Server

```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
python app.py
```

Backend will run on `http://localhost:5000`

#### Terminal 2 - Frontend Development Server

```bash
cd frontend
npm start
```

Frontend will run on `http://localhost:3000`

### Using the App

1. **Set Your Budget**
   - Enter your monthly salary
   - Enter your current cash in hand
   - Click "Set Budget"

2. **Add Expenses**
   - Select an amount
   - Choose a category from the dropdown
   - Add an optional description
   - Click "Add Expense"
   - Use quick tags for faster entry

3. **View Analytics**
   - Dashboard shows your cash expiry date
   - Timeline chart visualizes cash depletion
   - Category breakdown shows spending distribution
   - Alerts warn about unsustainable spending patterns

## API Endpoints

### Budget Management
- `POST /api/budget` - Set salary and current cash
- `GET /api/budget` - Get current budget

### Expense Management
- `POST /api/expenses` - Add new expense
- `GET /api/expenses` - Get all expenses
- `DELETE /api/expenses/<index>` - Delete expense

### Analysis
- `GET /api/summary` - Get financial summary (burn rate, expiry, warnings)
- `GET /api/timeline?days=90` - Get cash projection timeline
- `GET /api/categories` - Get spending breakdown by category

### Configuration
- `GET /api/config` - Get available tags and categories
- `POST /api/config/categories` - Update category mappings

### Export
- `GET /api/export/csv` - Export expenses as CSV
- `GET /api/export/report` - Get full report JSON

## Default Expense Categories

### Needs (Essential)
- grocery
- vegetables
- utilities
- rent
- transport
- healthcare

### Wants (Discretionary)
- movie
- cigarette
- swiggy (or any food delivery)
- clothing
- entertainment
- dining

## Key Calculations

### Daily Burn Rate
Average daily spending = Total Spent / Number of Days with Transactions

### Cash Expiry Date
Days to Expiry = Current Cash / Daily Burn Rate

### Financial Warnings
- 🔴 **Critical**: Cash expires within 30 days
- 🟠 **Warning**: Daily spending exceeds monthly average
- 🔵 **Info**: Wants spending > 40% of total

## Configuration

### Google Sheets Integration (Optional)

To enable Google Sheets integration:

1. Create a Google Service Account
2. Download credentials.json
3. Create a Google Sheet and share it with the service account
4. Update `.env` with:
   ```
   GOOGLE_CREDENTIALS_PATH=credentials.json
   GOOGLE_SHEET_ID=<your-sheet-id>
   ```

Without this, the app uses local JSON storage (expenses.json).

## Development

### Adding New Expense Tags

Edit `backend/services/financial_calculator.py`:

```python
DEFAULT_CATEGORIES = {
    'your_tag': 'needs',  # or 'wants'
    ...
}
```

### Customizing Colors

Edit `frontend/src/components/CategoryBreakdown.jsx`:

```javascript
const COLORS = {
  your_tag: '#COLOR_HEX',
  ...
};
```

## Building for Production

### Backend
```bash
# Using gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Frontend
```bash
cd frontend
npm run build
```

The build folder will be served by the Flask app.

## Troubleshooting

### "Module not found" errors
- Backend: Run `pip install -r requirements.txt`
- Frontend: Run `npm install`

### Port already in use
- Backend: Change FLASK_PORT in .env
- Frontend: Set PORT=3001 before npm start

### CORS errors
- Ensure Flask CORS is enabled (it is by default)
- Check REACT_APP_API_URL in frontend .env

### Data not persisting
- Check that `expenses.json` is writable
- For Google Sheets, ensure credentials.json is valid

## Future Enhancements

- [ ] Multiple user accounts with authentication
- [ ] Recurring expenses
- [ ] Budget goals and alerts
- [ ] Mobile app (React Native)
- [ ] PDF report generation
- [ ] Email notifications
- [ ] Spending trends and forecasts
- [ ] Multi-currency support

## License

MIT License - feel free to use this for personal or commercial projects.

## Contributing

Contributions welcome! Please submit issues and pull requests.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

**Happy Planning! 🎯**