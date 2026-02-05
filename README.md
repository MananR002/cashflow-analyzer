# Cashflow Analyzer

A small Node.js library that analyzes personal cash flow from transactions data and produces simple useful summaries like monthly income, expenses, net cashflow and burn rate.

## Installation

```bash
npm install cashflow-analyzer
```

## Usage

```js
const CashflowAnalyzer = require('cashflow-analyzer');

// Example transactions
const transactions = [
  { date: '2024-01-05', amount: 5000, description: 'Salary' },
  { date: '2024-01-10', amount: -200, description: 'Groceries' }
];

const analysis = CashflowAnalyzer.analyze(transactions, { currency: 'USD' }); // optional for currency support
console.log(analysis); // See output fields below
```

## Demo

Run a working example locally:

```bash
node demo.js
```

(See `demo.js` for sample usage and full output.)

## Output

Returns object focused on end-user metrics (e.g., biggest expense category, saving rate %):
- `totalIncome`, `totalExpenses`, `netCashflow`, `savingRate` (%): Overall aggregates
- `biggestExpenseCategory`: Cat with highest expenses
- `categoryBreakdown`: Per-category income/expenses/net
- `monthlyIncome`, `monthlyExpenses`, `monthlyNetCashflow`: Grouped by YYYY-MM (raw)
- `monthlyData`: Array of monthly aggregates (sorted; month as readable "Jan/2024", with per-month biggestExpenseCategory, savingRate)
- `burnRate`: Avg monthly expenses (rounded)
- `insights`: Array of end-user insight objects (e.g., savings %, largest expense)
- `currency`: From options (default 'USD'; for dashboard/view)
- `summary`: Additional stats

Example monthlyData entry: `{ month: 'Jan/2024', income: 6000, expenses: 200, net: 5800, biggestExpenseCategory: 'food', savingRate: 97 }` (or 'Unknown' for bad dates)

Example insights: `[{ type: 'savings', message: 'You are saving 94% of your income.' }, { type: 'expense', message: 'Following is the largest expense category: food' }]`

## Input Format

The `analyze` function expects an array of transaction objects for easy structured input:

```js
[
  {
    date: 'YYYY-MM-DD',      // Required: ISO date string (e.g., '2024-01-05')
    amount: number,          // Required: Positive for income, negative for expense (e.g., 5000 or -200)
    description: string,     // Required: Brief description
    category: string,        // Optional: e.g., 'salary', 'food', 'rent'
    id: string               // Optional: Unique identifier
  }
  // ... more transactions
]
```

### Rules
- Any transaction with valid non-zero numeric amount is included in calculations (amounts always considered).
- Invalid/missing date falls back to 'Unknown' month group.
- Invalid/missing category falls back to 'uncategorized'.
- Description, category, id are optional (fallbacks applied; no skipping based on them).
- Zero or non-numeric amounts are skipped.
- At least one valid amount required for meaningful analysis.
- Transactions can be in any order (analysis groups by month).
- Extra fields ignored.

## Structure

- `src/index.js`: Lean main entry (orchestrates calculations)
- `src/calculators.js`: Split utility methods for each calculation type (totals, categories, monthly, etc.) with descriptive names for easy debugging
- `test/`: Comprehensive tests
- `package.json`: Configuration with Jest test setup

## Testing

```bash
npm test
```

## Development

Adjusted for amounts always included (fallbacks to 'uncategorized'/'Unknown' for bad fields; only non-amounts skipped). Descriptive var names; calculators split for debuggability. Further features (e.g., advanced filtering) can be added.
