const {
  getMonthlyAggregates,
  getCategoryBreakdown,
  calculateOverallMetrics,
  formatMonthlyData,
  formatInsights
} = require('./calculators');

class CashflowAnalyzer {
  /**
   * Analyzes transactions per input format in README.
   * Supports optional options.currency (default 'USD') for dashboard/view use.
   */
  static analyze(transactions = [], options = {}) {
    const currency = options.currency || 'USD';
    const monthlyAggregates = getMonthlyAggregates(transactions);
    const categoryBreakdownMap = getCategoryBreakdown(transactions);
    const overallMetrics = calculateOverallMetrics(monthlyAggregates, categoryBreakdownMap, transactions);
    const monthlyDataArray = formatMonthlyData(monthlyAggregates);

    const {
      totalIncomeAmount,
      totalExpensesAmount,
      netCashflowAmount,
      savingRatePercentage,
      biggestExpenseCategoryName,
      burnRateAmount,
      monthsCoveredCount
    } = overallMetrics;

    const insightsArray = formatInsights(totalIncomeAmount, savingRatePercentage, biggestExpenseCategoryName);

    return {
      totalIncome: totalIncomeAmount,
      totalExpenses: totalExpensesAmount,
      netCashflow: netCashflowAmount,
      savingRate: `${savingRatePercentage}%`, // string with % for clarity
      biggestExpenseCategory: biggestExpenseCategoryName,
      categoryBreakdown: categoryBreakdownMap,
      monthlyIncome: monthlyAggregates.monthlyIncomeMap,
      monthlyExpenses: monthlyAggregates.monthlyExpensesMap,
      monthlyNetCashflow: monthlyAggregates.monthlyNetMap,
      monthlyData: monthlyDataArray,
      burnRate: burnRateAmount,
      insights: insightsArray,
      currency, // for dashboard/view (e.g., 'USD', 'EUR'); amounts in this currency
      summary: {
        totalTransactions: transactions.length,
        monthsCovered: monthsCoveredCount,
        avgMonthlyIncome: monthsCoveredCount > 0 ? Math.round(totalIncomeAmount / monthsCoveredCount) : 0,
        avgMonthlyExpenses: burnRateAmount
      }
    };
  }
}

module.exports = CashflowAnalyzer;
