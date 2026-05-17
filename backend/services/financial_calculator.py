"""Financial calculations for expense tracking and cash projection."""

from datetime import datetime, timedelta
from typing import List, Dict, Tuple
import statistics

class FinancialCalculator:
    """Calculate financial metrics and project cash depletion."""

    DEFAULT_CATEGORIES = {
        'movie': 'wants',
        'cigarette': 'wants',
        'swiggy': 'wants',
        'grocery': 'needs',
        'vegetables': 'needs',
        'utilities': 'needs',
        'rent': 'needs',
        'transport': 'needs',
        'healthcare': 'needs',
        'clothing': 'wants',
        'entertainment': 'wants',
        'dining': 'wants',
    }

    @staticmethod
    def calculate_daily_burn_rate(expenses: List[Dict]) -> float:
        """Calculate average daily spending rate from expense history."""
        if not expenses:
            return 0.0

        daily_spends = {}
        for expense in expenses:
            date = expense.get('date', datetime.now().strftime('%Y-%m-%d'))
            amount = float(expense.get('amount', 0))
            daily_spends[date] = daily_spends.get(date, 0) + amount

        if not daily_spends:
            return 0.0

        daily_values = list(daily_spends.values())
        return sum(daily_values) / len(daily_values)

    @staticmethod
    def calculate_cash_expiry(current_cash: float, daily_burn_rate: float) -> Dict:
        """Calculate when cash will expire at current burn rate."""
        if daily_burn_rate <= 0:
            return {
                'days_to_expiry': float('inf'),
                'expiry_date': None,
                'warning': 'No spending detected or negative burn rate'
            }

        days = current_cash / daily_burn_rate
        expiry_date = (datetime.now() + timedelta(days=days)).strftime('%Y-%m-%d')

        return {
            'days_to_expiry': round(days, 2),
            'expiry_date': expiry_date,
            'daily_burn_rate': round(daily_burn_rate, 2)
        }

    @staticmethod
    def project_cash_timeline(current_cash: float, daily_burn_rate: float,
                             days: int) -> List[Dict]:
        """Project cash balance over specified days."""
        timeline = []

        if daily_burn_rate <= 0:
            for i in range(days):
                timeline.append({
                    'day': i,
                    'date': (datetime.now() + timedelta(days=i)).strftime('%Y-%m-%d'),
                    'cash': current_cash
                })
            return timeline

        for i in range(days):
            cash_remaining = max(0, current_cash - (daily_burn_rate * i))
            timeline.append({
                'day': i,
                'date': (datetime.now() + timedelta(days=i)).strftime('%Y-%m-%d'),
                'cash': round(cash_remaining, 2)
            })

            if cash_remaining <= 0:
                break

        return timeline

    @staticmethod
    def categorize_expenses(expenses: List[Dict],
                           category_map: Dict[str, str] = None) -> Dict[str, List[Dict]]:
        """Group expenses by category (needs/wants)."""
        if category_map is None:
            category_map = FinancialCalculator.DEFAULT_CATEGORIES

        categorized = {'needs': [], 'wants': []}

        for expense in expenses:
            tag = expense.get('tag', '').lower()
            category = category_map.get(tag, 'wants')

            expense_with_cat = {**expense, 'category': category}
            categorized[category].append(expense_with_cat)

        return categorized

    @staticmethod
    def calculate_category_percentages(expenses: List[Dict],
                                      salary: float,
                                      category_map: Dict[str, str] = None) -> Dict:
        """Calculate spending percentage by category and by tag."""
        if not expenses or salary <= 0:
            return {'by_category': {}, 'by_tag': {}}

        if category_map is None:
            category_map = FinancialCalculator.DEFAULT_CATEGORIES

        total_spent = sum(float(e.get('amount', 0)) for e in expenses)

        # By category (needs/wants)
        by_category = {'needs': 0, 'wants': 0}
        for expense in expenses:
            tag = expense.get('tag', '').lower()
            category = category_map.get(tag, 'wants')
            by_category[category] += float(expense.get('amount', 0))

        # By individual tag
        by_tag = {}
        for expense in expenses:
            tag = expense.get('tag', 'uncategorized')
            if tag not in by_tag:
                by_tag[tag] = {'amount': 0, 'count': 0}
            by_tag[tag]['amount'] += float(expense.get('amount', 0))
            by_tag[tag]['count'] += 1

        # Calculate percentages
        result = {
            'by_category': {
                'needs': {
                    'amount': round(by_category['needs'], 2),
                    'percentage': round((by_category['needs'] / salary * 100) if salary > 0 else 0, 2)
                },
                'wants': {
                    'amount': round(by_category['wants'], 2),
                    'percentage': round((by_category['wants'] / salary * 100) if salary > 0 else 0, 2)
                }
            },
            'by_tag': {}
        }

        for tag, data in by_tag.items():
            result['by_tag'][tag] = {
                'amount': round(data['amount'], 2),
                'count': data['count'],
                'percentage': round((data['amount'] / salary * 100) if salary > 0 else 0, 2)
            }

        return result

    @staticmethod
    def get_warnings(current_cash: float, daily_burn_rate: float,
                    salary: float, expenses: List[Dict]) -> List[Dict]:
        """Generate financial warnings."""
        warnings = []

        if daily_burn_rate > salary / 30:
            warnings.append({
                'type': 'high_burn_rate',
                'severity': 'warning',
                'message': f'Daily spending (₹{daily_burn_rate:.2f}) exceeds monthly salary average (₹{salary/30:.2f})'
            })

        expiry = FinancialCalculator.calculate_cash_expiry(current_cash, daily_burn_rate)
        if expiry['days_to_expiry'] < 30:
            warnings.append({
                'type': 'low_cash_warning',
                'severity': 'critical',
                'message': f'Cash will expire in {expiry["days_to_expiry"]:.0f} days'
            })

        # Check wants vs needs ratio
        categorized = FinancialCalculator.categorize_expenses(expenses)
        wants_total = sum(float(e.get('amount', 0)) for e in categorized['wants'])
        needs_total = sum(float(e.get('amount', 0)) for e in categorized['needs'])
        total = wants_total + needs_total

        if total > 0 and wants_total / total > 0.4:
            warnings.append({
                'type': 'high_wants_ratio',
                'severity': 'info',
                'message': f'Wants spending is {(wants_total/total*100):.0f}% of total (consider reducing discretionary spending)'
            })

        return warnings
