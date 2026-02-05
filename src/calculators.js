const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getMonthlyAggregates(transactions) {
  const monthlyIncomeMap = {};
  const monthlyExpensesMap = {};
  const monthlyNetMap = {};
  const monthlyCategoryExpensesMap = {};

  transactions.forEach(transaction => {
    if (typeof transaction.amount !== 'number' || isNaN(transaction.amount) || transaction.amount === 0) return;
    const rawDate = transaction.date;
    const monthKey = (typeof rawDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) && !isNaN(new Date(rawDate).getTime())) 
      ? rawDate.slice(0, 7) 
      : 'unknown';
    const category = (typeof transaction.category === 'string' && transaction.category.trim() !== '') 
      ? transaction.category 
      : 'uncategorized';
    const transactionAmount = transaction.amount;

    if (!monthlyIncomeMap[monthKey]) monthlyIncomeMap[monthKey] = 0;
    if (!monthlyExpensesMap[monthKey]) monthlyExpensesMap[monthKey] = 0;
    if (!monthlyNetMap[monthKey]) monthlyNetMap[monthKey] = 0;
    if (!monthlyCategoryExpensesMap[monthKey]) monthlyCategoryExpensesMap[monthKey] = {};

    if (transactionAmount > 0) {
      monthlyIncomeMap[monthKey] += transactionAmount;
    } else {
      const expenseAmount = Math.abs(transactionAmount);
      monthlyExpensesMap[monthKey] += expenseAmount;
      if (!monthlyCategoryExpensesMap[monthKey][category]) monthlyCategoryExpensesMap[monthKey][category] = 0;
      monthlyCategoryExpensesMap[monthKey][category] += expenseAmount;
    }
    monthlyNetMap[monthKey] += transactionAmount;
  });

  return {
    monthlyIncomeMap,
    monthlyExpensesMap,
    monthlyNetMap,
    monthlyCategoryExpensesMap
  };
}

function getCategoryBreakdown(transactions) {
  const categoryBreakdownMap = {};

  transactions.forEach(transaction => {
    if (typeof transaction.amount !== 'number' || isNaN(transaction.amount) || transaction.amount === 0) return;
    const category = (typeof transaction.category === 'string' && transaction.category.trim() !== '') 
      ? transaction.category 
      : 'uncategorized';
    const transactionAmount = transaction.amount;

    if (!categoryBreakdownMap[category]) {
      categoryBreakdownMap[category] = { income: 0, expenses: 0, net: 0 };
    }
    if (transactionAmount > 0) {
      categoryBreakdownMap[category].income += transactionAmount;
    } else {
      categoryBreakdownMap[category].expenses += Math.abs(transactionAmount);
    }
    categoryBreakdownMap[category].net += transactionAmount;
  });

  return categoryBreakdownMap;
}

function calculateOverallMetrics(monthlyAggregates, categoryBreakdownMap, transactions) {
  const { monthlyIncomeMap, monthlyExpensesMap } = monthlyAggregates;
  let totalIncomeAmount = 0;
  let totalExpensesAmount = 0;

  Object.values(monthlyIncomeMap).forEach(income => { totalIncomeAmount += income; });
  Object.values(monthlyExpensesMap).forEach(expenses => { totalExpensesAmount += expenses; });

  const netCashflowAmount = totalIncomeAmount - totalExpensesAmount;
  const monthsCoveredCount = Object.keys(monthlyIncomeMap).length || 1;
  const burnRateAmount = monthsCoveredCount > 0 ? Math.round(totalExpensesAmount / monthsCoveredCount) : 0;
  const savingRatePercentage = totalIncomeAmount > 0 ? Math.round((netCashflowAmount / totalIncomeAmount) * 100) : 0;

  let biggestExpenseCategoryName = 'none';
  let maxExpenseAmount = 0;
  Object.keys(categoryBreakdownMap).forEach(categoryName => {
    const categoryExpenses = categoryBreakdownMap[categoryName].expenses;
    if (categoryExpenses > maxExpenseAmount) {
      maxExpenseAmount = categoryExpenses;
      biggestExpenseCategoryName = categoryName;
    }
  });

  return {
    totalIncomeAmount,
    totalExpensesAmount,
    netCashflowAmount,
    savingRatePercentage,
    biggestExpenseCategoryName,
    burnRateAmount,
    monthsCoveredCount
  };
}

function formatMonthlyData(monthlyAggregates) {
  const { monthlyIncomeMap, monthlyExpensesMap, monthlyNetMap, monthlyCategoryExpensesMap } = monthlyAggregates;
  const sortedMonthKeys = Object.keys(monthlyIncomeMap).sort();

  return sortedMonthKeys.map(monthKey => {
    let formattedMonth;
    if (monthKey === 'unknown') {
      formattedMonth = 'Unknown';
    } else {
      const [yearPart, monthPart] = monthKey.split('-');
      formattedMonth = `${MONTH_NAMES[parseInt(monthPart) - 1]}/${yearPart}`;
    }
    const incomeForMonth = monthlyIncomeMap[monthKey];
    const expensesForMonth = monthlyExpensesMap[monthKey];
    const netForMonth = monthlyNetMap[monthKey];
    const savingRateForMonth = incomeForMonth > 0 ? Math.round((netForMonth / incomeForMonth) * 100) : 0;

    const categoryExpensesForMonth = monthlyCategoryExpensesMap[monthKey] || {};
    let biggestExpenseForMonth = 'none';
    let maxExpenseForMonth = 0;
    Object.keys(categoryExpensesForMonth).forEach(categoryName => {
      const categoryExpenseAmount = categoryExpensesForMonth[categoryName];
      if (categoryExpenseAmount > maxExpenseForMonth) {
        maxExpenseForMonth = categoryExpenseAmount;
        biggestExpenseForMonth = categoryName;
      }
    });

    return {
      month: formattedMonth,
      income: incomeForMonth,
      expenses: expensesForMonth,
      net: netForMonth,
      biggestExpenseCategory: biggestExpenseForMonth,
      savingRate: savingRateForMonth
    };
  });
}

function formatInsights(totalIncomeAmount, savingRatePercentage, biggestExpenseCategoryName) {
  const insightsArray = [];

  if (totalIncomeAmount > 0) {
    insightsArray.push({
      type: 'savings',
      message: `You are saving ${savingRatePercentage}% of your income.`
    });
  }

  if (biggestExpenseCategoryName !== 'none') {
    insightsArray.push({
      type: 'expense',
      message: `Following is the largest expense category: ${biggestExpenseCategoryName}`
    });
  }

  return insightsArray;
}

module.exports = {
  getMonthlyAggregates,
  getCategoryBreakdown,
  calculateOverallMetrics,
  formatMonthlyData,
  formatInsights
};
