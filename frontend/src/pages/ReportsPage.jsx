import { useRef, useState } from 'react';
import { reportApi } from '../api/reportApi';
import { EmptyState } from '../components/Feedback';
import { DownloadIcon } from '../components/Icons';
import GrowthComparisonCards from '../components/reports/GrowthComparisonCards';
import PaymentBreakdownCard from '../components/reports/PaymentBreakdownCard';
import ReportCustomersSection from '../components/reports/ReportCustomersSection';
import ReportFilterBar from '../components/reports/ReportFilterBar';
import ReportSummaryCards from '../components/reports/ReportSummaryCards';
import ReportTable from '../components/reports/ReportTable';
import { exportSalesReportCsv } from '../utils/reportCsvExport';

export default function ReportsPage({ onOpenBills, notify }) {
  const [period, setPeriod] = useState('DAILY');
  const [report, setReport] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [customersExpanded, setCustomersExpanded] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('ALL');
  const customersSectionRef = useRef(null);

  const handlePeriodChange = (nextPeriod) => {
    setPeriod(nextPeriod);
    setReport(null);
    setHasApplied(false);
    setCustomersExpanded(false);
    setSelectedPaymentMethod('ALL');
  };

  const handleApplyFilter = async (e) => {
    e.preventDefault();
    setLoading(true);
    setHasApplied(true);
    setCustomersExpanded(false);
    setSelectedPaymentMethod('ALL');
    try {
      const data = await reportApi.getReport({ period });
      setReport(data);
    } catch (err) {
      setReport(null);
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPaymentMethod = (methodKey) => {
    setSelectedPaymentMethod(methodKey);
    setCustomersExpanded(true);
    window.setTimeout(() => {
      customersSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleExportCsv = () => {
    if (!report || !report.rows.length) {
      notify('No data to export', 'info');
      return;
    }
    const fileName = exportSalesReportCsv(report);
    notify(`CSV downloaded: ${fileName}`, 'success');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales, Profit &amp; Growth Report</h1>
          <p className="page-subtitle">
            दैनंदिन, साप्ताहिक किंवा मासिक निवडा आणि <strong>Apply</strong> वर क्लिक करून विक्री, नफा, वाढ (%) आणि उरलेला साठा पहा.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary"
            disabled={!report || !report.rows.length || loading}
            onClick={handleExportCsv}
          >
            <DownloadIcon size={16} />
            Export CSV
          </button>
        </div>
      </div>

      <ReportFilterBar
        period={period}
        loading={loading}
        onPeriodChange={handlePeriodChange}
        onApply={handleApplyFilter}
      />

      {!hasApplied ? (
        <div className="card">
          <EmptyState
            title="Apply a filter to view report"
            description="Choose Daily, Weekly, or Monthly above, then click Apply to load sales, expenses, profit, remaining stock, and growth."
          />
        </div>
      ) : (
        <>
          <ReportSummaryCards report={report} />
          <PaymentBreakdownCard
            paymentBreakdown={report?.paymentBreakdown}
            selectedMethod={customersExpanded ? selectedPaymentMethod : 'ALL'}
            onSelectMethod={handleSelectPaymentMethod}
          />
          <GrowthComparisonCards growthSummary={report?.growthSummary} period={report?.period} />
          <ReportTable report={report} loading={loading} />
          {!loading && report && (
            <div ref={customersSectionRef}>
              <ReportCustomersSection
                customerRows={report.customerRows || []}
                expanded={customersExpanded}
                selectedMethod={selectedPaymentMethod}
                onToggleExpand={() => setCustomersExpanded((prev) => !prev)}
                onMethodChange={setSelectedPaymentMethod}
                onOpenBills={onOpenBills}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
