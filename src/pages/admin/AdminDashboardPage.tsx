import { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  ClipboardList,
  DollarSign,
  Clock,
  CheckCircle2,
  MapPin,
  Users,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  DashboardOverview,
  RevenuePoint,
  fetchDashboardOverview,
  fetchRevenueSeries,
} from '../../api/admin';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminDashboardPage() {
  const { getIdToken } = useAuth();
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [revenue, setRevenue] = useState<RevenuePoint[]>([]);
  const [range, setRange] = useState<'30d' | '90d' | '12m'>('30d');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Missing admin authentication token.');
      const [ov, rev] = await Promise.all([
        fetchDashboardOverview(token),
        fetchRevenueSeries(token, range),
      ]);
      setOverview(ov);
      setRevenue(rev);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [getIdToken, range]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (loading && !overview) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-brand-blue-muted gap-3">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
        <p className="text-sm font-medium">Loading overview metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
        <span>{error}</span>
      </div>
    );
  }

  if (!overview) return null;

  const cards = [
    {
      label: 'Total Bookings',
      value: overview.totalBookings.toLocaleString(),
      sub: `${overview.cancelledBookings} cancelled`,
      icon: ClipboardList,
      tone: 'bg-blue-50 text-primary-500',
    },
    {
      label: 'Confirmed Revenue',
      value: `$${overview.grossConfirmedRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      sub: `Net $${overview.netConfirmedRevenue.toLocaleString()} + Tax $${overview.taxCollected.toLocaleString()}`,
      icon: DollarSign,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Pending Bookings',
      value: overview.pendingBookings.toLocaleString(),
      sub: `$${overview.pendingValue.toLocaleString()} awaiting confirmation`,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Confirmed Bookings',
      value: overview.confirmedBookings.toLocaleString(),
      sub: `${overview.totalCustomers} customers • ${overview.totalDestinations} destinations`,
      icon: CheckCircle2,
      tone: 'bg-indigo-50 text-indigo-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-brand-blue-dark">
            Dashboard Overview
          </h1>
          <p className="text-xs text-brand-blue-muted mt-1">
            Revenue includes confirmed bookings only (no double counting).
          </p>
        </div>
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-gray-200 w-max">
          {(['30d', '90d', '12m'] as const).map((opt) => (
            <button
              key={opt}
              onClick={() => setRange(opt)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                range === opt
                  ? 'bg-primary-500 text-white shadow-xs'
                  : 'text-brand-blue-muted hover:text-brand-blue-dark'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-5 border border-gray-100 custom-shadow space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-brand-blue-muted">{card.label}</span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.tone}`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="font-display font-extrabold text-2xl text-brand-blue-dark">
                {card.value}
              </p>
              <p className="text-[11px] text-brand-blue-muted">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Revenue Chart */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 custom-shadow space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-base text-brand-blue-dark">
              Revenue Analytics
            </h2>
            <p className="text-xs text-brand-blue-muted">Gross confirmed revenue grouped by payment date</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-brand-blue-muted">
            <span className="inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              {overview.totalCustomers}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {overview.totalDestinations}
            </span>
          </div>
        </div>

        {revenue.length === 0 ? (
          <div className="h-60 flex items-center justify-center text-xs text-brand-blue-muted bg-gray-50 rounded-xl">
            No confirmed bookings recorded in the selected {range} range yet.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenue}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0266d9" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0266d9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value: unknown) => [`$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 'Gross Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="grossRevenue"
                  stroke="#0266d9"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recent Bookings */}
      <div className="bg-white rounded-2xl border border-gray-100 custom-shadow overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-display font-bold text-base text-brand-blue-dark">Recent Bookings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-brand-blue-muted uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3 font-bold">Destination</th>
                <th className="px-5 py-3 font-bold">Type</th>
                <th className="px-5 py-3 font-bold">Travel Date</th>
                <th className="px-5 py-3 font-bold">Price</th>
                <th className="px-5 py-3 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {overview.recentBookings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-brand-blue-muted">
                    No bookings yet.
                  </td>
                </tr>
              ) : (
                overview.recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-blue-50/20">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-brand-blue-dark">{b.destinationName}</p>
                      <p className="text-[11px] text-brand-blue-muted">{b.location}</p>
                    </td>
                    <td className="px-5 py-3.5 uppercase text-[10px] font-bold text-primary-500">
                      {b.type}
                    </td>
                    <td className="px-5 py-3.5 text-brand-blue-muted">{b.date}</td>
                    <td className="px-5 py-3.5 font-semibold text-brand-blue-dark">
                      ${Number(b.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          b.status === 'Confirmed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : b.status === 'Cancelled'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
