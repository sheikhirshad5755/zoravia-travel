import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Loader2, AlertCircle, MapPin } from 'lucide-react';
import {
  AdminDestination,
  DestinationPayload,
  createAdminDestination,
  deleteAdminDestination,
  fetchAdminDestinations,
  updateAdminDestination,
} from '../../api/admin';
import { useAuth } from '../../contexts/AuthContext';

const emptyForm: DestinationPayload = {
  name: '',
  location: '',
  price: 699,
  tag: 'Popular',
  imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80',
  description: '',
  duration: '5 Days / 4 Nights',
  rating: 4.8,
  reviews: 0,
  highlights: [],
  active: true,
};

export default function AdminDestinationsPage() {
  const { getIdToken } = useAuth();
  const [destinations, setDestinations] = useState<AdminDestination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<DestinationPayload>(emptyForm);
  const [highlightsText, setHighlightsText] = useState('');
  const [saving, setSaving] = useState(false);

  const loadDestinations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Missing admin authentication token.');
      setDestinations(await fetchAdminDestinations(token));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load destinations.');
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    void loadDestinations();
  }, [loadDestinations]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setHighlightsText('Roundtrip Flights\n4-Star Resort Stay\nDaily Breakfast');
    setModalOpen(true);
  };

  const openEdit = (d: AdminDestination) => {
    setEditingId(d.id);
    setForm({
      name: d.name,
      location: d.location,
      price: Number(d.price),
      tag: d.tag,
      imageUrl: d.imageUrl,
      description: d.description,
      duration: d.duration,
      rating: d.rating,
      reviews: d.reviews,
      highlights: d.highlights,
      active: d.active,
    });
    setHighlightsText(d.highlights.join('\n'));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Missing admin authentication token.');
      const payload: DestinationPayload = {
        ...form,
        price: Number(form.price),
        rating: Number(form.rating),
        reviews: Number(form.reviews),
        highlights: highlightsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      };
      if (editingId) {
        const updated = await updateAdminDestination(token, editingId, payload);
        setDestinations((prev) => prev.map((d) => (d.id === editingId ? updated : d)));
      } else {
        const created = await createAdminDestination(token, payload);
        setDestinations((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save destination.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this destination? This action is recorded in the audit log.')) {
      return;
    }
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Missing admin authentication token.');
      await deleteAdminDestination(token, id);
      setDestinations((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete destination.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-brand-blue-dark">
            Destination Management
          </h1>
          <p className="text-xs text-brand-blue-muted mt-1">
            Create, edit, publish, or remove travel packages stored in Firestore.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Destination
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-16 flex items-center justify-center text-brand-blue-muted gap-2 text-xs">
          <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
          Loading destinations...
        </div>
      ) : destinations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-xs text-brand-blue-muted">
          No destinations in Firestore yet. Click &ldquo;Add Destination&rdquo; to create your first package.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {destinations.map((d) => (
            <div
              key={d.id}
              className="bg-white rounded-2xl border border-gray-100 overflow-hidden custom-shadow flex flex-col"
            >
              <div className="relative h-44 bg-slate-100">
                <img
                  src={d.imageUrl}
                  alt={d.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[10px] font-bold text-brand-blue-dark">
                  {d.tag}
                </span>
                <span
                  className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    d.active ? 'bg-emerald-500 text-white' : 'bg-gray-500 text-white'
                  }`}
                >
                  {d.active ? 'Active' : 'Hidden'}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-bold text-base text-brand-blue-dark">{d.name}</h3>
                    <span className="font-display font-bold text-primary-500">
                      ${Number(d.price).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-brand-blue-muted flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" />
                    {d.location} • {d.duration}
                  </p>
                  <p className="text-xs text-brand-blue-muted mt-2 line-clamp-2">{d.description}</p>
                </div>
                <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
                  <button
                    onClick={() => openEdit(d)}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 text-primary-500 hover:bg-blue-100 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => void handleDelete(d.id)}
                    className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f1e36]/50">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="font-display font-bold text-lg text-brand-blue-dark">
                {editingId ? 'Edit Destination' : 'Add Destination'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Location</label>
                <input
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Price (USD)</label>
                <input
                  required
                  type="number"
                  min={1}
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Tag</label>
                <select
                  value={form.tag}
                  onChange={(e) =>
                    setForm({ ...form, tag: e.target.value as 'Bestseller' | 'Popular' | 'Trending' })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 outline-none"
                >
                  <option value="Bestseller">Bestseller</option>
                  <option value="Popular">Popular</option>
                  <option value="Trending">Trending</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Duration</label>
                <input
                  required
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Image URL (https://)</label>
                <input
                  required
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">Package Highlights (one per line)</label>
                <textarea
                  rows={3}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="dest-active"
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                <label htmlFor="dest-active" className="font-semibold">
                  Active (visible on customer site)
                </label>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-gray-100 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {editingId ? 'Save Changes' : 'Create Destination'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
