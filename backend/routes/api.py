"""API endpoints for financial planner."""

from flask import Blueprint, request, jsonify
from datetime import datetime
from services.financial_calculator import FinancialCalculator
from services.sheets_service import LocalStorageService

api = Blueprint('api', __name__, url_prefix='/api')
storage = LocalStorageService()

# In-memory session storage for current budget
current_budget = {'salary': 0, 'current_cash': 0, 'categories': {}}


@api.route('/health', methods=['GET'])
def health():
    """Health check endpoint."""
    return jsonify({'status': 'ok', 'timestamp': datetime.now().isoformat()})


@api.route('/expenses', methods=['POST'])
def add_expense():
    """Add a new expense."""
    try:
        data = request.json
        expense = {
            'amount': float(data.get('amount', 0)),
            'tag': data.get('tag', 'uncategorized').lower(),
            'description': data.get('description', ''),
            'date': data.get('date', datetime.now().strftime('%Y-%m-%d'))
        }

        if expense['amount'] <= 0:
            return jsonify({'error': 'Amount must be positive'}), 400

        storage.append_expense(expense)

        return jsonify({
            'message': 'Expense added successfully',
            'expense': expense
        }), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 400


@api.route('/expenses', methods=['GET'])
def get_expenses():
    """Get all expenses."""
    try:
        expenses = storage.get_expenses()
        return jsonify({'expenses': expenses, 'count': len(expenses)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api.route('/budget', methods=['POST'])
def set_budget():
    """Set budget (salary and current cash)."""
    try:
        data = request.json
        salary = float(data.get('salary', 0))
        current_cash = float(data.get('current_cash', 0))

        if salary <= 0 or current_cash <= 0:
            return jsonify({'error': 'Salary and cash must be positive'}), 400

        current_budget['salary'] = salary
        current_budget['current_cash'] = current_cash
        storage.update_budget(salary, current_cash)

        return jsonify({
            'message': 'Budget updated',
            'budget': current_budget
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 400


@api.route('/budget', methods=['GET'])
def get_budget():
    """Get current budget."""
    return jsonify({
        'budget': current_budget,
        'stored': storage.get_budget()
    }), 200


@api.route('/summary', methods=['GET'])
def get_summary():
    """Get financial summary (burn rate, expiry date, etc.)."""
    try:
        expenses = storage.get_expenses()

        if not current_budget['salary'] or not current_budget['current_cash']:
            return jsonify({'error': 'Budget not set. Please set salary and cash first.'}), 400

        burn_rate = FinancialCalculator.calculate_daily_burn_rate(expenses)
        expiry = FinancialCalculator.calculate_cash_expiry(
            current_budget['current_cash'], burn_rate)
        warnings = FinancialCalculator.get_warnings(
            current_budget['current_cash'], burn_rate,
            current_budget['salary'], expenses)

        return jsonify({
            'budget': current_budget,
            'daily_burn_rate': burn_rate,
            'expiry': expiry,
            'total_expenses': sum(float(e.get('amount', 0)) for e in expenses),
            'expense_count': len(expenses),
            'warnings': warnings
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api.route('/timeline', methods=['GET'])
def get_timeline():
    """Get projected cash timeline."""
    try:
        days = int(request.args.get('days', 90))
        expenses = storage.get_expenses()

        if not current_budget['current_cash']:
            return jsonify({'error': 'Budget not set'}), 400

        burn_rate = FinancialCalculator.calculate_daily_burn_rate(expenses)
        timeline = FinancialCalculator.project_cash_timeline(
            current_budget['current_cash'], burn_rate, days)

        return jsonify({'timeline': timeline, 'daily_burn_rate': burn_rate}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api.route('/categories', methods=['GET'])
def get_categories():
    """Get spending breakdown by category."""
    try:
        expenses = storage.get_expenses()

        if not current_budget['salary']:
            return jsonify({'error': 'Budget not set'}), 400

        percentages = FinancialCalculator.calculate_category_percentages(
            expenses, current_budget['salary'])
        categorized = FinancialCalculator.categorize_expenses(expenses)

        return jsonify({
            'percentages': percentages,
            'categorized': {
                'needs': categorized['needs'],
                'wants': categorized['wants']
            }
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api.route('/config', methods=['GET'])
def get_config():
    """Get available expense tags and categories."""
    return jsonify({
        'default_categories': FinancialCalculator.DEFAULT_CATEGORIES,
        'available_tags': list(FinancialCalculator.DEFAULT_CATEGORIES.keys()),
        'category_types': ['needs', 'wants']
    }), 200


@api.route('/config/categories', methods=['POST'])
def update_categories():
    """Update category mappings for tags."""
    try:
        data = request.json
        current_budget['categories'] = data.get('categories', {})
        return jsonify({
            'message': 'Categories updated',
            'categories': current_budget['categories']
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@api.route('/export/csv', methods=['GET'])
def export_csv():
    """Export expenses as CSV."""
    try:
        import csv
        from io import StringIO

        expenses = storage.get_expenses()
        output = StringIO()
        writer = csv.DictWriter(output, fieldnames=['date', 'amount', 'tag', 'description'])
        writer.writeheader()
        writer.writerows(expenses)

        return {
            'filename': 'expenses.csv',
            'content': output.getvalue()
        }, 200, {'Content-Type': 'text/csv'}

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api.route('/export/report', methods=['GET'])
def export_report():
    """Generate summary report."""
    try:
        expenses = storage.get_expenses()

        if not current_budget['salary'] or not current_budget['current_cash']:
            return jsonify({'error': 'Budget not set'}), 400

        burn_rate = FinancialCalculator.calculate_daily_burn_rate(expenses)
        expiry = FinancialCalculator.calculate_cash_expiry(
            current_budget['current_cash'], burn_rate)
        categories = FinancialCalculator.calculate_category_percentages(
            expenses, current_budget['salary'])

        report = {
            'generated': datetime.now().isoformat(),
            'budget': current_budget,
            'summary': {
                'total_expenses': sum(float(e.get('amount', 0)) for e in expenses),
                'expense_count': len(expenses),
                'daily_burn_rate': burn_rate,
                'days_to_expiry': expiry['days_to_expiry'],
                'expiry_date': expiry['expiry_date']
            },
            'categories': categories,
            'expenses': expenses[:50]  # Last 50 expenses
        }

        return jsonify(report), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api.route('/expenses/<int:index>', methods=['DELETE'])
def delete_expense(index):
    """Delete an expense by index."""
    try:
        expenses = storage.get_expenses()

        if index < 0 or index >= len(expenses):
            return jsonify({'error': 'Invalid expense index'}), 404

        deleted = expenses.pop(index)
        storage.data['expenses'] = expenses
        storage._save_data()

        return jsonify({
            'message': 'Expense deleted',
            'deleted': deleted
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500
