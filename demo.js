const CashflowAnalyzer = require('./src/index');

// Sample transactions (mix of income/expenses with categories)
const transactions = [
  { date: '2024-01-05', amount: 5000, description: 'Salary', category: 'salary' },
  { date: '2024-01-10', amount: -200, description: 'Groceries', category: 'food' },
  { date: '2024-02-15', amount: -100, description: 'Utilities', category: 'utilities' },
  { date: '2024-01-20', amount: 1000, description: 'Freelance', category: 'salary' },
  { date: '2024-03-05', amount: -50, description: 'Misc', category: 'other' }
];

console.log('=== Cashflow Analysis Demo ===\n');

// Optional: pass { currency: 'EUR' } for dashboard currency support (default USD)
const analysis = CashflowAnalyzer.analyze(transactions, { currency: 'USD' });

console.dir(analysis, { depth: null });
