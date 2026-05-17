"""Google Sheets integration for expense tracking."""

import os
from datetime import datetime
from typing import List, Dict, Optional
import json

class SheetsService:
    """Handle Google Sheets integration for persistent data storage."""

    def __init__(self, sheet_url: Optional[str] = None, sheet_id: Optional[str] = None):
        """Initialize Sheets service with optional URL or Sheet ID."""
        self.sheet_url = sheet_url or os.getenv('GOOGLE_SHEET_URL')
        self.sheet_id = sheet_id or os.getenv('GOOGLE_SHEET_ID')
        self.api_key = os.getenv('GOOGLE_API_KEY')
        self.credentials_path = os.getenv('GOOGLE_CREDENTIALS_PATH', 'credentials.json')
        self.service = None
        self._init_service()

    def _init_service(self):
        """Initialize Google Sheets API service."""
        try:
            from google.auth.transport.requests import Request
            from google.oauth2.service_account import Credentials
            from googleapiclient.discovery import build

            if not os.path.exists(self.credentials_path):
                print(f"Note: {self.credentials_path} not found. Sheets integration will use local storage.")
                return

            scopes = ['https://www.googleapis.com/auth/spreadsheets']
            credentials = Credentials.from_service_account_file(
                self.credentials_path, scopes=scopes)

            self.service = build('sheets', 'v4', credentials=credentials)
        except Exception as e:
            print(f"Could not initialize Google Sheets API: {e}")
            print("Falling back to local JSON storage...")

    def append_expense(self, expense: Dict) -> bool:
        """Append expense to Google Sheet."""
        if not self.service or not self.sheet_id:
            return False

        try:
            values = [[
                expense.get('date', datetime.now().strftime('%Y-%m-%d')),
                expense.get('amount', 0),
                expense.get('tag', ''),
                expense.get('description', ''),
            ]]

            self.service.spreadsheets().values().append(
                spreadsheetId=self.sheet_id,
                range='Expenses!A:D',
                valueInputOption='USER_ENTERED',
                body={'values': values}
            ).execute()

            return True
        except Exception as e:
            print(f"Error appending to sheet: {e}")
            return False

    def get_expenses(self) -> List[Dict]:
        """Fetch all expenses from Google Sheet."""
        if not self.service or not self.sheet_id:
            return []

        try:
            result = self.service.spreadsheets().values().get(
                spreadsheetId=self.sheet_id,
                range='Expenses!A:D'
            ).execute()

            values = result.get('values', [])
            expenses = []

            for row in values[1:]:  # Skip header
                if len(row) >= 3:
                    expenses.append({
                        'date': row[0],
                        'amount': float(row[1]) if row[1] else 0,
                        'tag': row[2],
                        'description': row[3] if len(row) > 3 else ''
                    })

            return expenses
        except Exception as e:
            print(f"Error fetching from sheet: {e}")
            return []

    def update_budget(self, salary: float, current_cash: float) -> bool:
        """Update budget info in Google Sheet."""
        if not self.service or not self.sheet_id:
            return False

        try:
            values = [[
                datetime.now().strftime('%Y-%m-%d'),
                salary,
                current_cash
            ]]

            self.service.spreadsheets().values().update(
                spreadsheetId=self.sheet_id,
                range='Budget!A2:C2',
                valueInputOption='USER_ENTERED',
                body={'values': values}
            ).execute()

            return True
        except Exception as e:
            print(f"Error updating budget: {e}")
            return False


class LocalStorageService:
    """Fallback local JSON storage for expenses when Sheets API is unavailable."""

    def __init__(self, storage_file: str = 'expenses.json'):
        self.storage_file = storage_file
        self.data = self._load_data()

    def _load_data(self) -> Dict:
        """Load data from JSON file."""
        if os.path.exists(self.storage_file):
            try:
                with open(self.storage_file, 'r') as f:
                    return json.load(f)
            except Exception as e:
                print(f"Error loading data: {e}")
                return {'expenses': [], 'budget': {}}
        return {'expenses': [], 'budget': {}}

    def _save_data(self):
        """Save data to JSON file."""
        try:
            with open(self.storage_file, 'w') as f:
                json.dump(self.data, f, indent=2)
        except Exception as e:
            print(f"Error saving data: {e}")

    def append_expense(self, expense: Dict) -> bool:
        """Add expense to local storage."""
        if 'expenses' not in self.data:
            self.data['expenses'] = []

        self.data['expenses'].append({
            **expense,
            'date': expense.get('date', datetime.now().strftime('%Y-%m-%d')),
            'timestamp': datetime.now().isoformat()
        })
        self._save_data()
        return True

    def get_expenses(self) -> List[Dict]:
        """Get all expenses from local storage."""
        return self.data.get('expenses', [])

    def update_budget(self, salary: float, current_cash: float) -> bool:
        """Update budget info in local storage."""
        self.data['budget'] = {
            'salary': salary,
            'current_cash': current_cash,
            'updated': datetime.now().isoformat()
        }
        self._save_data()
        return True

    def get_budget(self) -> Dict:
        """Get budget info from local storage."""
        return self.data.get('budget', {})
