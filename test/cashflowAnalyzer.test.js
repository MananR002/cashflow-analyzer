const CashflowAnalyzer = require('../src/index');

describe('CashflowAnalyzer', () => {
  const sampleTransactions = [
    { date: '2024-01-05', amount: 5000, description: 'Salary', category: 'salary' },
    { date: '2024-01-10', amount: -200, description: 'Groceries', category: 'food' },
    { date: '2024-02-15', amount: -100, description: 'Utilities', category: 'utilities' },
    { date: '2024-01-20', amount: 1000, description: 'Freelance', category: 'salary' },
    { date: '2024-03-05', amount: -50, description: 'Misc', category: 'other' }
  ];

  test('computes totals and net cashflow', () => {
    const result = CashflowAnalyzer.analyze(sampleTransactions);
    expect(result.totalIncome).toBe(6000);
    expect(result.totalExpenses).toBe(350);
    expect(result.netCashflow).toBe(5650);
  });

  test('provides category wise breakdown', () => {
    const result = CashflowAnalyzer.analyze(sampleTransactions);
    expect(result.categoryBreakdown).toEqual({
      salary: { income: 6000, expenses: 0, net: 6000 },
      food: { income: 0, expenses: 200, net: -200 },
      utilities: { income: 0, expenses: 100, net: -100 },
      other: { income: 0, expenses: 50, net: -50 }
    });
  });

  test('groups monthly summaries', () => {
    const result = CashflowAnalyzer.analyze(sampleTransactions);
    expect(result.monthlyIncome).toEqual({ '2024-01': 6000, '2024-02': 0, '2024-03': 0 });
    expect(result.monthlyExpenses).toEqual({ '2024-01': 200, '2024-02': 100, '2024-03': 50 });
    expect(result.monthlyNetCashflow).toEqual({ '2024-01': 5800, '2024-02': -100, '2024-03': -50 });
  });

  test('computes burn rate and summary', () => {
    const result = CashflowAnalyzer.analyze(sampleTransactions);
    expect(result.burnRate).toBe(117);
    expect(result.summary).toEqual({
      totalTransactions: 5,
      monthsCovered: 3,
      avgMonthlyIncome: 2000,
      avgMonthlyExpenses: 117
    });
  });

  test('computes saving rate and biggest expense category', () => {
    const result = CashflowAnalyzer.analyze(sampleTransactions);
    expect(result.savingRate).toBe('94%');
    expect(result.biggestExpenseCategory).toBe('food');
    expect(result.currency).toBe('USD');
    expect(result.insights).toEqual([
      { type: 'savings', message: 'You are saving 94% of your income.' },
      { type: 'expense', message: 'Following is the largest expense category: food' }
    ]);
  });

  test('provides monthly aggregated data with formatted months and per-month insights', () => {
    const result = CashflowAnalyzer.analyze(sampleTransactions);
    expect(result.monthlyData).toEqual([
      {
        month: 'Jan/2024',
        income: 6000,
        expenses: 200,
        net: 5800,
        biggestExpenseCategory: 'food',
        savingRate: 97
      },
      {
        month: 'Feb/2024',
        income: 0,
        expenses: 100,
        net: -100,
        biggestExpenseCategory: 'utilities',
        savingRate: 0
      },
      {
        month: 'Mar/2024',
        income: 0,
        expenses: 50,
        net: -50,
        biggestExpenseCategory: 'other',
        savingRate: 0
      }
    ]);
  });

  test('includes all valid amounts in calculations with fallbacks for bad fields (to uncategorized/unknown)', () => {
    const mixedTransactions = [
      { date: '2024-01-05', amount: 5000, description: 'Salary', category: 'salary' }, // valid
      { date: '2024-13-01', amount: 100, description: 'Bad month' }, // bad date -> unknown month, uncat
      { date: '2024-02-01', amount: 0, description: 'Zero amount' }, // zero amount skipped
      { date: '2024-02-10', amount: -100, description: '' }, // missing desc, but amount included (uncat)
      { date: '2024-03-01', amount: -50, description: 'Valid', category: 123 }, // bad cat -> uncat
      { date: '2024-03-05', amount: -50, description: 'Valid', id: 456 }, // bad id ignored
      { date: '2024-04-01', amount: 200, description: 'Valid' } // valid
    ];
    const result = CashflowAnalyzer.analyze(mixedTransactions);
    expect(result.totalIncome).toBe(5300); // all non-zero amounts included
    expect(result.totalExpenses).toBe(200);
    expect(result.categoryBreakdown.uncategorized).toBeDefined(); // bad fields fallback here
    expect(result.monthlyData.some(m => m.month === 'Unknown')).toBe(true); // bad date included
    expect(result.summary.totalTransactions).toBe(7);
    expect(result.summary.monthsCovered).toBe(5); // includes unknown
  });

  test('handles empty or invalid transactions gracefully', () => {
    const emptyResult = CashflowAnalyzer.analyze([]);
    expect(emptyResult).toEqual(expect.objectContaining({
      totalIncome: 0,
      totalExpenses: 0,
      netCashflow: 0,
      burnRate: 0,
      savingRate: '0%',
      biggestExpenseCategory: 'none',
      monthlyData: [],
      insights: [],
      currency: 'USD',
      summary: expect.objectContaining({
        totalTransactions: 0,
        monthsCovered: 1
      })
    }));
    const allInvalidResult = CashflowAnalyzer.analyze([{ date: 'invalid', amount: 'not-number', description: 123 }]);
    expect(allInvalidResult).toEqual(expect.objectContaining({
      totalIncome: 0,
      totalExpenses: 0,
      insights: [],
      currency: 'USD',
      summary: expect.objectContaining({ totalTransactions: 1, monthsCovered: 1 })
    }));
  });

  test('supports custom currency option', () => {
    const result = CashflowAnalyzer.analyze(sampleTransactions, { currency: 'EUR' });
    expect(result.currency).toBe('EUR');
    expect(result.savingRate).toBe('94%');
  });
});
