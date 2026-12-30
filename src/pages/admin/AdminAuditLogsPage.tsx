import { useCallback, useEffect, useState } from 'react';
import { Loader2, AlertCircle, History } from 'lucide-react';
import { AuditLogItem, fetchAuditLogs } from '../../api/admin';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminAuditLogsPage() {
  const { getIdToken } = useAuth();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Missing admin authentication token.');
      setLogs(await fetchAuditLogs(token, 100));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audit logs.');
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl text-brand-blue-dark">Audit Logs</h1>
        <p className="text-xs text-brand-blue-muted mt-1">
          Append-only history of administrative mutations across bookings and destinations.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 custom-shadow overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center text-brand-blue-muted gap-2 text-xs">
            <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
            Loading audit logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="py-12 text-center text-xs text-brand-blue-muted flex flex-col items-center gap-2">
            <History className="w-6 h-6 text-gray-300" />
            No admin actions recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {logs.map((entry) => (
              <div key={entry.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-primary-500 font-bold text-[10px] uppercase">
                      {entry.action}
                    </span>
                    <span className="font-mono text-[11px] text-brand-blue-muted">
                      {entry.targetType}/{entry.targetId}
                    </span>
                  </div>
                  <p className="text-brand-blue-dark font-medium">{entry.reason || '—'}</p>
                  <p className="text-[11px] text-brand-blue-muted">Actor: {entry.actorEmail || entry.actorUid}</p>
                </div>
                <span className="text-[11px] text-brand-blue-muted font-mono shrink-0">
                  {entry.timestamp}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
