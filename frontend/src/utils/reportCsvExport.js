import { downloadCsv } from './csvExport';

export function exportSalesReportCsv(report) {
  const headers = [
    'Period',
    'Bills',
    'Sales',
    'Sales Growth %',
    'Collected',
    'Pending',
    'Stock Expense',
    'COGS (Cost of Sold Items)',
    'Gross Profit (Sales - COGS)',
    'Profit Growth %',
    'Net Cash Flow',
  ];

  const rows = report.rows.map((r) => [
    r.label,
    r.billCount,
    r.sales,
    r.salesGrowthPct ?? '',
    r.collected,
    r.pending,
    r.stockExpense,
    r.cogs,
    r.grossProfit,
    r.profitGrowthPct ?? '',
    r.netCashFlow,
  ]);

  rows.push([
    'TOTAL',
    report.totalBills,
    report.totalSales,
    '',
    report.totalCollected,
    report.totalPending,
    report.totalStockExpense,
    report.totalCogs,
    report.grossProfit,
    '',
    report.netCashFlow,
  ]);

  if (report.remainingStock) {
    rows.push([]);
    rows.push([
      'REMAINING STOCK SNAPSHOT',
      `Active Items: ${report.remainingStock.totalActiveItems}`,
      `Units: ${report.remainingStock.totalUnitsRemaining}`,
      `Cost Value: ${report.remainingStock.valueAtCost}`,
      `Potential Sales: ${report.remainingStock.potentialSalesValue}`,
      `Potential Profit: ${report.remainingStock.potentialProfit}`,
      `Low Stock: ${report.remainingStock.lowStockCount}`,
      `Out/Negative: ${report.remainingStock.outOrNegativeCount}`,
    ]);
  }

  if (report.paymentBreakdown) {
    rows.push([]);
    rows.push([
      'PAYMENT MODE BREAKDOWN',
      `Cash: ${report.paymentBreakdown.cash}`,
      `UPI/Online: ${report.paymentBreakdown.upi}`,
      `Card: ${report.paymentBreakdown.card}`,
      `Other: ${report.paymentBreakdown.other}`,
      `Credit/Pending: ${report.paymentBreakdown.creditPending}`,
    ]);
  }

  if (report.customerRows?.length) {
    rows.push([]);
    rows.push([
      'CUSTOMER BREAKDOWN',
      'Mobile',
      'Address',
      'Bills',
      'Sales',
      'Cash',
      'UPI',
      'Card',
      'Other',
      'Pending',
      'Profit',
    ]);
    report.customerRows.forEach((c) => {
      rows.push([
        c.customerName,
        c.customerMobile,
        c.customerAddress || '',
        c.billCount,
        c.totalSales,
        c.cashPaid,
        c.upiPaid,
        c.cardPaid,
        c.otherPaid,
        c.pendingAmount,
        c.profit,
      ]);
    });
  }

  const fileName = `MSK_Report_${report.period}_${report.fromDate}_to_${report.toDate}.csv`;
  downloadCsv(fileName, headers, rows);
  return fileName;
}
