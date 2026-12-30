import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  IndianRupee,
  AlertTriangle,
  Users,
  DoorOpen,
  Building2,
  Zap,
  Wrench,
  TrendingUp,
  Receipt,
  Calendar,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ownerApi as api } from '@/owner/api/ownerApi';
import { RecordCollectionModal } from '@/owner/components/RecordCollectionModal';

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

const YEARLY_RANGES = [
  { value: '1Y', label: '1 Year' },
  { value: '2Y', label: '2 Years' },
  { value: '3Y', label: '3 Years' },
  { value: '4Y', label: '4 Years' },
  { value: '5Y', label: '5 Years' },
  { value: 'MAX', label: 'Max' },
];

function formatCurrency(val: number): string {
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
}

export const OwnerDashboardPage: React.FC = () => {
  const queryClient = useQueryClient();
  const now = new Date();
  const currentYear = now.getFullYear();

  const [mode, setMode] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedRange, setSelectedRange] = useState<string>('1Y');

  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [initialTenantId, setInitialTenantId] = useState<string | undefined>(undefined);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const yearOptions = useMemo(() => {
    const years: number[] = [];
    for (let y = currentYear; y >= currentYear - 5; y--) {
      years.push(y);
    }
    return years;
  }, [currentYear]);

  const {
    data: metrics,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['owner', 'dashboard', mode, selectedMonth, selectedYear, selectedRange],
    queryFn: () =>
      api.getDashboardMetrics({
        mode,
        month: mode === 'MONTHLY' ? selectedMonth : undefined,
        year: mode === 'MONTHLY' ? selectedYear : undefined,
        range: mode === 'YEARLY' ? selectedRange : undefined,
      }),
  });

  const totalCollection = metrics?.totalCollection ?? metrics?.collectedThisMonth ?? 0;
  const totalOutstanding = metrics?.totalOutstanding ?? metrics?.outstandingDues ?? 0;
  const rentCollection = metrics?.rentCollection ?? 0;
  const electricityCollection = metrics?.electricityCollection ?? 0;
  const maintenanceCollection = metrics?.maintenanceCollection ?? 0;
  const totalExpenses = metrics?.totalExpenses ?? 0;
  const netIncome = metrics?.netIncome ?? totalCollection - totalExpenses;

  const totalProperties = metrics?.totalProperties ?? 0;
  const totalRooms = metrics?.totalRooms ?? 0;
  const occupiedRooms = metrics?.occupiedRooms ?? 0;
  const vacantRooms = metrics?.vacantRooms ?? 0;
  const activeTenants = metrics?.activeTenants ?? 0;

  const chartPoints = metrics?.collectionVsOutstanding ?? [];
  const maxChartVal = useMemo(() => {
    const rawMax = Math.max(
      ...chartPoints.map((p) => Math.max(p.collected, p.outstanding)),
      0
    );
    return rawMax > 0 ? rawMax : 10000;
  }, [chartPoints]);

  const hasChartData = chartPoints.some((p) => p.collected > 0 || p.outstanding > 0);
  const topDues = metrics?.topOutstandingDues ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1c2b25]">Owner Dashboard</h1>
          <p className="text-sm text-[#5c7167]">
            Financial overview for{' '}
            <strong className="text-[#1c2b25]">{metrics?.periodLabel || metrics?.month || 'Current Period'}</strong>
          </p>
        </div>
      </div>

      {/* Global Reporting Filters */}
      <div className="hod-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#165b33]" />
          <span className="text-xs font-semibold text-[#5c7167] uppercase">Reporting Mode:</span>
          <div className="inline-flex rounded-xl bg-[#f7faf8] p-1 border border-[#e5ece8]">
            <button
              type="button"
              onClick={() => setMode('MONTHLY')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'MONTHLY' ? 'bg-[#165b33] text-white' : 'text-[#5c7167] hover:text-[#1c2b25]'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setMode('YEARLY')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'YEARLY' ? 'bg-[#165b33] text-white' : 'text-[#5c7167] hover:text-[#1c2b25]'
              }`}
            >
              Yearly
            </button>
          </div>
        </div>

        {mode === 'MONTHLY' ? (
          <div className="flex items-center gap-2">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="hod-input text-xs py-1.5 w-36"
              aria-label="Select Month"
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="hod-input text-xs py-1.5 w-24"
              aria-label="Select Year"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            {YEARLY_RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setSelectedRange(r.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  selectedRange === r.value
                    ? 'bg-[#1c2b25] text-white'
                    : 'bg-[#f7faf8] border border-[#e5ece8] text-[#5c7167] hover:text-[#1c2b25]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center text-sm text-red-700">
          <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
          Failed to load dashboard analytics.
        </div>
      )}

      {/* Financial Summary Cards (Period-Responsive) */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-xs font-bold text-[#5c7167] uppercase tracking-wider">
            Financial Summary ({metrics?.periodLabel || 'Selected Period'})
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          <SummaryCard
            title="Total Collection"
            value={formatCurrency(totalCollection)}
            subtitle="All verified payments"
            icon={<IndianRupee className="w-4 h-4" />}
            accent="emerald"
            loading={isLoading}
          />
          <SummaryCard
            title="Total Outstanding"
            value={formatCurrency(totalOutstanding)}
            subtitle="Total unpaid dues as of today"
            icon={<AlertTriangle className="w-4 h-4" />}
            accent="red"
            loading={isLoading}
          />
          <SummaryCard
            title="Rent Collection"
            value={formatCurrency(rentCollection)}
            subtitle="Collected towards rent"
            icon={<Receipt className="w-4 h-4" />}
            accent="emerald"
            loading={isLoading}
          />
          <SummaryCard
            title="Electricity Collection"
            value={formatCurrency(electricityCollection)}
            subtitle="Collected towards electricity"
            icon={<Zap className="w-4 h-4" />}
            accent="amber"
            loading={isLoading}
          />
          <SummaryCard
            title="Maintenance Collection"
            value={formatCurrency(maintenanceCollection)}
            subtitle="Cleaning & water charges"
            icon={<Wrench className="w-4 h-4" />}
            accent="slate"
            loading={isLoading}
          />
          <SummaryCard
            title="Total Expenses"
            value={formatCurrency(totalExpenses)}
            subtitle="Operational & upkeep costs"
            icon={<Receipt className="w-4 h-4" />}
            accent="red"
            loading={isLoading}
          />
          <SummaryCard
            title="Net Income"
            value={formatCurrency(netIncome)}
            subtitle="Collection minus expenses"
            icon={<TrendingUp className="w-4 h-4" />}
            accent={netIncome >= 0 ? 'emerald' : 'red'}
            loading={isLoading}
          />
        </div>
      </div>

      {/* Current Status Cards */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-xs font-bold text-[#5c7167] uppercase tracking-wider">
            Current Portfolio Status (Live)
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          <StatusCard
            title="Total Properties"
            value={String(totalProperties)}
            icon={<Building2 className="w-4 h-4 text-[#165b33]" />}
          />
          <StatusCard
            title="Total Rooms"
            value={String(totalRooms)}
            icon={<DoorOpen className="w-4 h-4 text-[#165b33]" />}
          />
          <StatusCard
            title="Occupied Rooms"
            value={String(occupiedRooms)}
            icon={<DoorOpen className="w-4 h-4 text-emerald-700" />}
          />
          <StatusCard
            title="Vacant Rooms"
            value={String(vacantRooms)}
            icon={<DoorOpen className="w-4 h-4 text-amber-600" />}
          />
          <StatusCard
            title="Active Tenants"
            value={String(activeTenants)}
            icon={<Users className="w-4 h-4 text-[#165b33]" />}
          />
        </div>
      </div>

      {/* Collection vs Outstanding Graph + Top Outstanding Dues */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Collection vs Outstanding Grouped Bar Chart */}
        <div className="hod-card p-5 lg:col-span-2 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-[#1c2b25]">Collection vs Outstanding</h2>
              <p className="text-xs text-[#5c7167]">
                {mode === 'MONTHLY'
                  ? 'Day-wise collected vs outstanding payable amounts'
                  : selectedRange === '1Y'
                  ? 'Month-wise collected vs outstanding payable amounts'
                  : 'Year-wise collected vs outstanding payable amounts'}
              </p>
            </div>
            <div className="flex items-center space-x-4 text-xs font-semibold">
              <div className="flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded bg-[#165b33] inline-block" />
                <span className="text-[#1c2b25]">Collected</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded bg-[#dc2626]/80 inline-block" />
                <span className="text-[#1c2b25]">Outstanding</span>
              </div>
            </div>
          </div>

          {!hasChartData ? (
            <div className="h-56 flex items-center justify-center border border-dashed border-[#e5ece8] rounded-xl text-xs text-[#5c7167]">
              No collection or outstanding transactions recorded for this period.
            </div>
          ) : (
            <div className="relative pt-6">
              {/* Tooltip */}
              {hoveredIdx !== null && chartPoints[hoveredIdx] && (
                <div className="mb-2 p-2.5 rounded-xl bg-[#1c2b25] text-white text-xs inline-flex items-center gap-4 shadow-lg">
                  <span className="font-bold">
                    {mode === 'MONTHLY' ? `Day ${chartPoints[hoveredIdx].label}` : chartPoints[hoveredIdx].label}
                  </span>
                  <span className="text-emerald-300">
                    Collected: {formatCurrency(chartPoints[hoveredIdx].collected)}
                  </span>
                  <span className="text-red-300">
                    Outstanding: {formatCurrency(chartPoints[hoveredIdx].outstanding)}
                  </span>
                </div>
              )}

              <div className="flex gap-2">
                {/* Y-Axis Labels */}
                <div className="flex flex-col justify-between h-52 text-[10px] text-[#5c7167] pr-1 py-1 text-right min-w-[48px]">
                  <span>{formatCurrency(maxChartVal)}</span>
                  <span>{formatCurrency(maxChartVal / 2)}</span>
                  <span>₹0</span>
                </div>

                {/* Bars */}
                <div className="flex-1 overflow-x-auto">
                  <div className="h-52 flex items-end justify-between gap-1.5 border-b border-l border-[#e5ece8] px-2 pt-2 min-w-[420px]">
                    {chartPoints.map((pt, idx) => {
                      const colPct = Math.max(pt.collected > 0 ? 4 : 0, (pt.collected / maxChartVal) * 100);
                      const outPct = Math.max(pt.outstanding > 0 ? 4 : 0, (pt.outstanding / maxChartVal) * 100);
                      return (
                        <div
                          key={pt.label}
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
                        >
                          <div className="w-full flex items-end justify-center gap-0.5 h-full">
                            <div
                              className="w-2.5 sm:w-3 bg-[#165b33] rounded-t transition-all group-hover:bg-[#1e7a45]"
                              style={{ height: `${colPct}%` }}
                              title={`Collected: ${formatCurrency(pt.collected)}`}
                            />
                            <div
                              className="w-2.5 sm:w-3 bg-[#dc2626]/80 rounded-t transition-all group-hover:bg-[#dc2626]"
                              style={{ height: `${outPct}%` }}
                              title={`Outstanding: ${formatCurrency(pt.outstanding)}`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* X-Axis Labels */}
                  <div className="flex justify-between gap-1.5 px-2 pt-1.5 min-w-[420px]">
                    {chartPoints.map((pt) => (
                      <div key={pt.label} className="flex-1 text-center text-[10px] font-medium text-[#5c7167]">
                        {pt.label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Top Outstanding Tenants */}
        <div className="hod-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#1c2b25]">Top Outstanding Dues</h2>
              <Link to="/owner/bills" className="text-xs font-semibold text-[#165b33] hover:underline flex items-center">
                View All <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </div>

            {topDues.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#5c7167]">
                All tenant dues are settled.
              </div>
            ) : (
              <div className="space-y-3">
                {topDues.map((due) => (
                  <div
                    key={due.tenantId}
                    className="p-3 rounded-xl bg-[#f7faf8] border border-[#e5ece8] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1c2b25] truncate">{due.tenantName}</p>
                      <p className="text-xs text-[#5c7167] truncate">
                        {due.propertyName} • Room {due.roomNumber}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-bold text-red-600">{formatCurrency(due.amount)}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setInitialTenantId(due.tenantId);
                          setShowCollectionModal(true);
                        }}
                        className="text-[11px] font-semibold text-[#165b33] hover:underline"
                      >
                        Collect
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <RecordCollectionModal
        isOpen={showCollectionModal}
        initialTenantId={initialTenantId}
        onClose={() => setShowCollectionModal(false)}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['owner', 'dashboard'] });
          queryClient.invalidateQueries({ queryKey: ['owner', 'tenants'] });
          queryClient.invalidateQueries({ queryKey: ['owner', 'bills'] });
        }}
      />
    </div>
  );
};

interface SummaryCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  accent: 'emerald' | 'red' | 'amber' | 'slate';
  loading?: boolean;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, subtitle, icon, accent, loading }) => {
  const accentStyles = {
    emerald: 'bg-[#e8f4ec] text-[#165b33]',
    red: 'bg-[#fdf0ef] text-[#b91c1c]',
    amber: 'bg-amber-50 text-amber-700',
    slate: 'bg-gray-100 text-[#1c2b25]',
  }[accent];

  return (
    <div className="hod-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5c7167]">{title}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${accentStyles}`}>{icon}</div>
      </div>
      <div className="mt-2.5">
        <div className="text-lg sm:text-2xl font-extrabold text-[#1c2b25] truncate">{loading ? '—' : value}</div>
        <p className="text-[11px] sm:text-xs text-[#5c7167] mt-0.5 truncate">{subtitle}</p>
      </div>
    </div>
  );
};

const StatusCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({
  title,
  value,
  icon,
}) => (
  <div className="hod-card p-4 flex items-center justify-between">
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5c7167]">{title}</p>
      <p className="text-xl font-extrabold text-[#1c2b25] mt-1">{value}</p>
    </div>
    <div className="w-9 h-9 rounded-xl bg-[#f7faf8] border border-[#e5ece8] flex items-center justify-center">
      {icon}
    </div>
  </div>
);
