import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  FileSpreadsheet,
  FileText,
  Printer,
  Mail,
  MessageCircle,
  CalendarClock,
  History,
  Plus,
  Trash2,
  Send,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { DashboardMetrics, Property } from '@/owner/types';
import { buildWhatsAppUrl } from '@/shared/utils/shareChannels';

const REPORT_TYPES = [
  { value: 'MONTHLY_OUTSTANDING', label: 'Monthly Outstanding Report' },
  { value: 'WEEKLY_OUTSTANDING', label: 'Weekly Outstanding Report' },
  { value: 'QUARTERLY_OUTSTANDING', label: 'Quarterly Outstanding Report' },
  { value: 'YEARLY_OUTSTANDING', label: 'Yearly Outstanding Report' },
  { value: 'CUSTOM_OUTSTANDING', label: 'Custom Date Range Outstanding' },
  { value: 'DAILY_COLLECTION', label: 'Daily Collection Report' },
  { value: 'WEEKLY_COLLECTION', label: 'Weekly Collection Report' },
  { value: 'MONTHLY_COLLECTION', label: 'Monthly Collection Report' },
  { value: 'QUARTERLY_COLLECTION', label: 'Quarterly Collection Report' },
  { value: 'YEARLY_COLLECTION', label: 'Yearly Collection Report' },
  { value: 'PROPERTY_FINANCIAL_SUMMARY', label: 'Property-wise Financial Summary' },
  { value: 'ROOM_COLLECTION', label: 'Room-wise Collection Report' },
  { value: 'TENANT_OUTSTANDING', label: 'Tenant-wise Outstanding Report' },
  { value: 'ELECTRICITY_COLLECTION', label: 'Electricity Collection Report' },
  { value: 'MAINTENANCE_COLLECTION', label: 'Maintenance Collection Report' },
  { value: 'ADVANCE_RENT', label: 'Advance Rent Report' },
  { value: 'EXPENSE_REPORT', label: 'Expense Report' },
  { value: 'INCOME_EXPENSE_SUMMARY', label: 'Income & Expense Summary' },
  { value: 'OCCUPANCY_REPORT', label: 'Occupancy Report' },
  { value: 'SECURITY_DEPOSIT', label: 'Security Deposit Report' },
];

type TabKey = 'overview' | 'generate' | 'scheduled' | 'history';

export const ReportsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [recipients, setRecipients] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Generate Report filters
  const [reportType, setReportType] = useState('MONTHLY_OUTSTANDING');
  const [propertyId, setPropertyId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [preview, setPreview] = useState<any | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  // New Schedule form
  const [schedName, setSchedName] = useState('');
  const [schedType, setSchedType] = useState('WEEKLY_OUTSTANDING');
  const [schedFreq, setSchedFreq] = useState('WEEKLY');
  const [schedFormat, setSchedFormat] = useState<'PDF' | 'EXCEL'>('PDF');
  const [schedTime, setSchedTime] = useState('08:00');

  const showMsg = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const loadAll = async () => {
    try {
      const [m, props, recs, scheds, hist] = await Promise.all([
        api.getDashboardMetrics().catch(() => null),
        api.getProperties().catch(() => []),
        api.listReportRecipients().catch(() => []),
        api.listReportSchedules().catch(() => []),
        api.listReportHistory().catch(() => []),
      ]);
      if (m) setMetrics(m);
      setProperties(props || []);
      setRecipients(recs || []);
      setSchedules(scheds || []);
      setHistory(hist || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleGenerate = async () => {
    setLoadingPreview(true);
    try {
      const res = await api.generateReport({
        reportType,
        from: fromDate || undefined,
        to: toDate || undefined,
        propertyId: propertyId || undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
      });
      setPreview(res);
    } catch (err: any) {
      showMsg('err', err?.message || 'Failed to generate report');
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleExport = async (format: 'PDF' | 'EXCEL') => {
    try {
      const { blob, filename } = await api.exportReport({
        reportType,
        format,
        from: fromDate || undefined,
        to: toDate || undefined,
        propertyId: propertyId || undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      showMsg('err', err?.message || `Failed to export ${format}`);
    }
  };

  const handleSendEmail = async () => {
    try {
      const exec = await api.sendReportEmail({
        reportType,
        from: fromDate || undefined,
        to: toDate || undefined,
        propertyId: propertyId || undefined,
        format: 'PDF',
        recipientIds: recipients.filter((r) => r.active).map((r) => r.id),
      });
      showMsg('ok', `Report email status: ${exec.status}`);
      loadAll();
    } catch (err: any) {
      showMsg('err', err?.message || 'Failed to send report email');
    }
  };

  const handleWhatsAppShare = async () => {
    const summaryText = preview
      ? `${preview.title} (${preview.periodFrom} to ${preview.periodTo})\n` +
        Object.entries(preview.summary || {})
          .map(([k, v]) => `${k}: ₹${Number(v).toLocaleString('en-IN')}`)
          .join('\n') +
        `\nOpen Reports: ${window.location.origin}/owner/reports`
      : `HOD Realty Report: ${window.location.origin}/owner/reports`;
    await api.logManualShare('WHATSAPP', 'REPORT', reportType).catch(() => {});
    window.open(buildWhatsAppUrl('', summaryText), '_blank', 'noopener,noreferrer');
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createReportSchedule({
        name: schedName || REPORT_TYPES.find((r) => r.value === schedType)?.label || schedType,
        reportType: schedType,
        frequency: schedFreq,
        attachmentFormat: schedFormat,
        timeOfDay: schedTime,
        active: true,
        recipientIds: recipients.filter((r) => r.active).map((r) => r.id),
      });
      setSchedName('');
      showMsg('ok', 'Scheduled report created');
      loadAll();
    } catch (err: any) {
      showMsg('err', err?.message || 'Failed to create schedule');
    }
  };

  const totalCollected = metrics?.totalCollection ?? metrics?.collectedThisMonth ?? 0;
  const totalOutstanding = metrics?.totalOutstanding ?? 0;
  const totalExpenses = metrics?.totalExpenses ?? 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Reports &amp; Analytics</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Generate, export (PDF/Excel), schedule, and share financial and occupancy reports
          </p>
        </div>
      </div>

      {toast && (
        <div
          className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            toast.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {toast.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Sub-tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[var(--border-color)]">
        {(
          [
            { key: 'overview', label: 'Overview', icon: BarChart3 },
            { key: 'generate', label: 'Generate Reports', icon: FileText },
            { key: 'scheduled', label: 'Scheduled Reports', icon: CalendarClock },
            { key: 'history', label: 'Report History', icon: History },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--surface-background)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="hod-card p-5">
              <p className="text-xs font-semibold text-[var(--text-muted)]">Total Collection</p>
              <p className="text-2xl font-bold text-[var(--primary)] mt-1">
                ₹{totalCollected.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="hod-card p-5">
              <p className="text-xs font-semibold text-[var(--text-muted)]">Total Outstanding</p>
              <p className="text-2xl font-bold text-red-600 mt-1">
                ₹{totalOutstanding.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="hod-card p-5">
              <p className="text-xs font-semibold text-[var(--text-muted)]">Total Expenses</p>
              <p className="text-2xl font-bold text-[var(--text-primary)] mt-1">
                ₹{totalExpenses.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="hod-card p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Quick Report Actions</h2>
              <p className="text-xs text-[var(--text-muted)]">
                {schedules.length} scheduled report(s) · {recipients.length} configured email recipient(s)
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTab('generate');
                handleGenerate();
              }}
              className="btn-primary text-xs py-2 px-4 min-h-[40px]"
            >
              Generate Report Now
            </button>
          </div>
        </div>
      )}

      {/* 2. Generate Reports */}
      {activeTab === 'generate' && (
        <div className="space-y-4">
          <div className="hod-card p-4 sm:p-5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="hod-input lg:col-span-2"
              >
                {REPORT_TYPES.map((rt) => (
                  <option key={rt.value} value={rt.value}>
                    {rt.label}
                  </option>
                ))}
              </select>

              <select
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="hod-input"
              >
                <option value="">All Properties</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="hod-input"
                title="From Date"
              />
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="hod-input"
                title="To Date"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="hod-input w-auto min-w-[140px]"
              >
                <option value="ALL">All Statuses</option>
                <option value="OUTSTANDING">Outstanding</option>
                <option value="PAID">Paid</option>
              </select>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={loadingPreview}
                  className="btn-primary text-xs py-2 px-4 min-h-[40px] gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingPreview ? 'animate-spin' : ''}`} />
                  <span>Preview Report</span>
                </button>
                <button type="button" onClick={() => handleExport('PDF')} className="btn-secondary text-xs py-2 px-3 min-h-[40px] gap-1">
                  <FileText className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
                <button type="button" onClick={() => handleExport('EXCEL')} className="btn-secondary text-xs py-2 px-3 min-h-[40px] gap-1">
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Excel</span>
                </button>
                <button type="button" onClick={() => window.print()} className="btn-secondary text-xs py-2 px-3 min-h-[40px] gap-1">
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button type="button" onClick={handleSendEmail} className="btn-secondary text-xs py-2 px-3 min-h-[40px] gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email</span>
                </button>
                <button type="button" onClick={handleWhatsAppShare} className="btn-secondary text-xs py-2 px-3 min-h-[40px] gap-1">
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>
          </div>

          {preview && (
            <div className="hod-card overflow-hidden">
              <div className="p-4 border-b border-[var(--border-color)] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">{preview.title}</h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Period: {preview.periodFrom} to {preview.periodTo}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 text-xs">
                  {Object.entries(preview.summary || {}).map(([k, v]) => (
                    <div key={k} className="px-2.5 py-1 rounded-lg bg-[var(--surface-background)] border border-[var(--border-color)]">
                      <span className="text-[var(--text-muted)]">{k}: </span>
                      <strong className="text-[var(--text-primary)]">
                        {k.toLowerCase().includes('rooms') || k.toLowerCase().includes('listed')
                          ? Number(v)
                          : `₹${Number(v).toLocaleString('en-IN')}`}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[var(--surface-background)] border-b border-[var(--border-color)] text-[var(--text-muted)] uppercase">
                      {(preview.columns || []).map((col: string) => (
                        <th key={col} className="px-3 py-2.5 font-semibold whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-color)]">
                    {(preview.rows || []).length === 0 ? (
                      <tr>
                        <td colSpan={preview.columns?.length || 1} className="p-6 text-center text-[var(--text-muted)]">
                          No records matched the selected filters.
                        </td>
                      </tr>
                    ) : (
                      (preview.rows || []).map((row: string[], idx: number) => (
                        <tr key={idx} className="hover:bg-[var(--surface-background)]/60">
                          {row.map((val, cIdx) => (
                            <td key={cIdx} className="px-3 py-2.5 whitespace-nowrap text-[var(--text-primary)]">
                              {val}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Scheduled Reports */}
      {activeTab === 'scheduled' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateSchedule} className="hod-card p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[var(--primary)]" />
              <span>Add Scheduled Report (Asia/Kolkata)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <input
                type="text"
                placeholder="Schedule Name (optional)"
                value={schedName}
                onChange={(e) => setSchedName(e.target.value)}
                className="hod-input"
              />
              <select value={schedType} onChange={(e) => setSchedType(e.target.value)} className="hod-input">
                {REPORT_TYPES.map((rt) => (
                  <option key={rt.value} value={rt.value}>
                    {rt.label}
                  </option>
                ))}
              </select>
              <select value={schedFreq} onChange={(e) => setSchedFreq(e.target.value)} className="hod-input">
                <option value="WEEKLY">Weekly (Mondays)</option>
                <option value="MONTHLY">Monthly (1st day)</option>
                <option value="QUARTERLY">Quarterly (1st day)</option>
                <option value="YEARLY">Yearly (Jan 1)</option>
              </select>
              <select value={schedFormat} onChange={(e) => setSchedFormat(e.target.value as 'PDF' | 'EXCEL')} className="hod-input">
                <option value="PDF">PDF Attachment</option>
                <option value="EXCEL">Excel Attachment</option>
              </select>
              <div className="flex gap-2">
                <input type="time" value={schedTime} onChange={(e) => setSchedTime(e.target.value)} className="hod-input" />
                <button type="submit" className="btn-primary text-xs px-4 whitespace-nowrap">
                  Save
                </button>
              </div>
            </div>
          </form>

          <div className="space-y-2.5">
            {schedules.length === 0 ? (
              <div className="hod-card p-6 text-center text-xs text-[var(--text-muted)]">
                No scheduled reports configured yet.
              </div>
            ) : (
              schedules.map((s) => (
                <div key={s.id} className="hod-card p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{s.name || s.reportType}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {s.frequency} at {s.timeOfDay} IST · {s.attachmentFormat} ·{' '}
                      <span className={s.active ? 'text-emerald-600 font-semibold' : 'text-gray-500'}>
                        {s.active ? 'Active' : 'Disabled'}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const exec = await api.sendReportScheduleNow(s.id);
                        showMsg('ok', `Send Now status: ${exec.status}`);
                        loadAll();
                      }}
                      className="btn-primary text-xs py-1.5 px-3 min-h-[36px] gap-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Now</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.updateReportSchedule(s.id, { ...s, active: !s.active });
                        loadAll();
                      }}
                      className="btn-secondary text-xs py-1.5 px-3 min-h-[36px]"
                    >
                      {s.active ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.deleteReportSchedule(s.id);
                        loadAll();
                      }}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      title="Delete schedule"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4. Report History */}
      {activeTab === 'history' && (
        <div className="hod-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[var(--surface-background)] border-b border-[var(--border-color)] text-[var(--text-muted)] uppercase">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Report Type</th>
                  <th className="px-4 py-3">Trigger</th>
                  <th className="px-4 py-3">Recipients</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-[var(--text-muted)]">
                      No report executions recorded yet.
                    </td>
                  </tr>
                ) : (
                  history.map((h) => (
                    <tr key={h.id}>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {h.executionDate ? new Date(h.executionDate).toLocaleString('en-IN') : '-'}
                      </td>
                      <td className="px-4 py-3 font-semibold">{h.reportType}</td>
                      <td className="px-4 py-3">{h.triggerType}</td>
                      <td className="px-4 py-3">{(h.recipients || []).join(', ') || '-'}</td>
                      <td className="px-4 py-3 font-bold">{h.status}</td>
                      <td className="px-4 py-3 text-right">
                        {(h.status === 'FAILED' || h.status === 'PARTIALLY_SENT') && (
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await api.retryReportExecution(h.id);
                              showMsg('ok', `Retry status: ${res.status}`);
                              loadAll();
                            }}
                            className="btn-secondary text-xs py-1 px-2.5 min-h-[32px]"
                          >
                            Retry
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
