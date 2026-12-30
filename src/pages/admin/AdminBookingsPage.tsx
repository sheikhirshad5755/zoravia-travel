import { useCallback, useEffect, useState } from 'react';
import { Search, Trash2, Eye, X, Loader2, AlertCircle } from 'lucide-react';
import {
  AdminBooking,
  deleteAdminBooking,
  fetchAdminBookings,
  updateAdminBookingStatus,
} from '../../api/admin';
import { useAuth } from '../../contexts/AuthContext';
import { SearchTab } from '../../types';

export default function AdminBookingsPage() {
  const { getIdToken } = useAuth();
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<SearchTab | 'all'>('all');
  const [selected, setSelected] = useState<AdminBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Missing admin authentication token.');
      const data = await fetchAdminBookings(token, {
        search,
        status: statusFilter,
        type: typeFilter,
      });
      setBookings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [getIdToken, search, statusFilter, typeFilter]);

  useEffect(() => {
    const timer = setTimeout(() => void loadBookings(), 200);
    return () => clearTimeout(timer);
  }, [loadBookings]);

  const handleStatusChange = async (
    id: string,
    nextStatus: 'Pending' | 'Confirmed' | 'Cancelled'
  ) => {
    setBusyId(id);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Missing admin authentication token.');
      const updated = await updateAdminBookingStatus(
        token,
        id,
        nextStatus,
        `Updated via Admin Dashboard to ${nextStatus}`
      );
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
      if (selected?.id === id) setSelected(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this booking permanently? This action is recorded in the audit log.')) {
      return;
    }
    setBusyId(id);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Missing admin authentication token.');
      await deleteAdminBooking(token, id);
      setBookings((prev) => prev.filter((b) => b.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete booking.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl text-brand-blue-dark">
          Booking Management
        </h1>
        <p className="text-xs text-brand-blue-muted mt-1">
          Search, inspect, update statuses, or remove bookings with full audit trail.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-gray-100 custom-shadow grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="md:col-span-2 flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200">
          <Search className="w-4 h-4 text-brand-blue-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, destination, location, or email..."
            className="w-full bg-transparent text-xs outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-medium outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as SearchTab | 'all')}
          className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-medium outline-none"
        >
          <option value="all">All Types</option>
          <option value="flights">Flights</option>
          <option value="hotels">Hotels</option>
          <option value="tours">Tours</option>
          <option value="packages">Packages</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 custom-shadow overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center text-brand-blue-muted gap-2 text-xs">
            <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
            Loading bookings...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-brand-blue-muted uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-bold">Booking</th>
                  <th className="px-4 py-3 font-bold">Customer</th>
                  <th className="px-4 py-3 font-bold">Type</th>
                  <th className="px-4 py-3 font-bold">Date</th>
                  <th className="px-4 py-3 font-bold">Subtotal</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-brand-blue-muted">
                      No matching bookings found.
                    </td>
                  </tr>
                ) : (
                  bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-blue-50/20">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-brand-blue-dark">{b.destinationName}</p>
                        <p className="text-[10px] font-mono text-brand-blue-muted">{b.id}</p>
                      </td>
                      <td className="px-4 py-3.5 text-brand-blue-muted">
                        {b.customerEmail || 'is7714467@gmail.com'}
                      </td>
                      <td className="px-4 py-3.5 uppercase text-[10px] font-bold text-primary-500">
                        {b.type}
                      </td>
                      <td className="px-4 py-3.5 text-brand-blue-muted">{b.date}</td>
                      <td className="px-4 py-3.5 font-semibold">
                        ${Number(b.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          disabled={busyId === b.id}
                          value={b.status}
                          onChange={(e) =>
                            void handleStatusChange(
                              b.id,
                              e.target.value as 'Pending' | 'Confirmed' | 'Cancelled'
                            )
                          }
                          className="px-2 py-1 rounded-lg border border-gray-200 bg-white text-[11px] font-semibold outline-none"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-1">
                        <button
                          onClick={() => setSelected(b)}
                          className="p-1.5 rounded-lg text-primary-500 hover:bg-blue-50 cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          disabled={busyId === b.id}
                          onClick={() => void handleDelete(b.id)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                          title="Delete Booking"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f1e36]/50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-gray-100 pb-3">
              <div>
                <p className="text-[10px] font-mono text-primary-500 font-bold">{selected.id}</p>
                <h2 className="font-display font-bold text-lg text-brand-blue-dark">
                  {selected.destinationName}
                </h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-brand-blue-muted">Location</dt>
                <dd className="font-semibold">{selected.location}</dd>
              </div>
              <div>
                <dt className="text-brand-blue-muted">Customer</dt>
                <dd className="font-semibold">{selected.customerEmail || 'is7714467@gmail.com'}</dd>
              </div>
              <div>
                <dt className="text-brand-blue-muted">Travel Date</dt>
                <dd className="font-semibold">{selected.date}</dd>
              </div>
              <div>
                <dt className="text-brand-blue-muted">Travelers</dt>
                <dd className="font-semibold">{selected.travelers} ({selected.quantity})</dd>
              </div>
              <div>
                <dt className="text-brand-blue-muted">Subtotal</dt>
                <dd className="font-semibold">${Number(selected.price).toFixed(2)}</dd>
              </div>
              <div>
                <dt className="text-brand-blue-muted">Pricing Source</dt>
                <dd className="font-semibold">{selected.pricingSource || 'legacy'}</dd>
              </div>
              <div>
                <dt className="text-brand-blue-muted">Status</dt>
                <dd className="font-semibold">{selected.status}</dd>
              </div>
              <div>
                <dt className="text-brand-blue-muted">Paid At</dt>
                <dd className="font-semibold">{selected.paidAt || '—'}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
