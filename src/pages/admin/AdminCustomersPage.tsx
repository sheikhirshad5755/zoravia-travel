import { useCallback, useEffect, useState } from 'react';
import { Search, Eye, X, Loader2, AlertCircle } from 'lucide-react';
import {
  CustomerDetail,
  CustomerSummary,
  fetchAdminCustomerDetail,
  fetchAdminCustomers,
} from '../../api/admin';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminCustomersPage() {
  const { getIdToken } = useAuth();
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Missing admin authentication token.');
      setCustomers(await fetchAdminCustomers(token, search));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, [getIdToken, search]);

  useEffect(() => {
    const timer = setTimeout(() => void loadCustomers(), 200);
    return () => clearTimeout(timer);
  }, [loadCustomers]);

  const openDetail = async (id: string) => {
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Missing admin authentication token.');
      setDetail(await fetchAdminCustomerDetail(token, id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customer details.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl text-brand-blue-dark">
          Customer Management
        </h1>
        <p className="text-xs text-brand-blue-muted mt-1">
          Customer profiles aggregated from real Firestore bookings with booking history.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl p-4 border border-gray-100 custom-shadow">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 max-w-md">
          <Search className="w-4 h-4 text-brand-blue-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by email..."
            className="w-full bg-transparent text-xs outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 custom-shadow overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center text-brand-blue-muted gap-2 text-xs">
            <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
            Loading customers...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-brand-blue-muted uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-5 py-3 font-bold">Email</th>
                  <th className="px-5 py-3 font-bold">Total Bookings</th>
                  <th className="px-5 py-3 font-bold">Confirmed</th>
                  <th className="px-5 py-3 font-bold">Pending</th>
                  <th className="px-5 py-3 font-bold">Lifetime Spend</th>
                  <th className="px-5 py-3 font-bold text-right">History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-brand-blue-muted">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  customers.map((c) => (
                    <tr key={c.id} className="hover:bg-blue-50/20">
                      <td className="px-5 py-3.5 font-semibold text-brand-blue-dark">{c.email}</td>
                      <td className="px-5 py-3.5">{c.totalBookings}</td>
                      <td className="px-5 py-3.5 text-emerald-600 font-semibold">{c.confirmedBookings}</td>
                      <td className="px-5 py-3.5 text-amber-600 font-semibold">{c.pendingBookings}</td>
                      <td className="px-5 py-3.5 font-semibold">
                        ${Number(c.lifetimeSpend).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => void openDetail(c.id)}
                          className="p-1.5 rounded-lg text-primary-500 hover:bg-blue-50 cursor-pointer"
                          title="View Booking History"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f1e36]/50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-gray-100 pb-3">
              <div>
                <h2 className="font-display font-bold text-lg text-brand-blue-dark">
                  {detail.customer.email}
                </h2>
                <p className="text-xs text-brand-blue-muted">
                  {detail.customer.totalBookings} bookings • Lifetime spend ${Number(detail.customer.lifetimeSpend).toFixed(2)}
                </p>
              </div>
              <button
                onClick={() => setDetail(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {detail.bookings.map((b) => (
                <div
                  key={b.id}
                  className="p-3.5 rounded-xl border border-gray-100 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-semibold text-brand-blue-dark">{b.destinationName}</p>
                    <p className="text-[11px] text-brand-blue-muted">
                      {b.location} • {b.date}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary-500">${Number(b.price).toFixed(2)}</p>
                    <p className="text-[10px] font-semibold text-brand-blue-muted">{b.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
