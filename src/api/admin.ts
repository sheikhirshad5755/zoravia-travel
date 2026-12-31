import { Booking, Destination, SearchTab } from '../types';
import { API_BASE } from './config';

export interface AdminBooking extends Omit<Booking, 'status'> {
  destinationId?: string | null;
  customerEmail?: string | null;
  taxAmount?: number | null;
  totalAmount?: number | null;
  paidAt?: string | null;
  updatedAt?: string | null;
  pricingSource?: string | null;
  status: 'Confirmed' | 'Pending' | 'Cancelled';
}

export interface DashboardOverview {
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  netConfirmedRevenue: number;
  taxCollected: number;
  grossConfirmedRevenue: number;
  pendingValue: number;
  totalDestinations: number;
  totalCustomers: number;
  recentBookings: AdminBooking[];
}

export interface RevenuePoint {
  period: string;
  bookingCount: number;
  subtotal: number;
  taxAmount: number;
  grossRevenue: number;
}

export interface AdminDestination extends Destination {
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DestinationPayload {
  name: string;
  location: string;
  price: number;
  tag: 'Bestseller' | 'Popular' | 'Trending';
  imageUrl: string;
  description: string;
  duration: string;
  rating: number;
  reviews: number;
  highlights: string[];
  active: boolean;
}

export interface CustomerSummary {
  id: string;
  email: string;
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  lifetimeSpend: number;
  firstBookingAt: string | null;
  lastBookingAt: string | null;
}

export interface CustomerDetail {
  customer: CustomerSummary;
  bookings: AdminBooking[];
}

export interface AuditLogItem {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  reason: string;
  timestamp: string;
}

interface ApiErrorPayload {
  message?: string;
  fieldErrors?: Record<string, string>;
}

async function adminRequest<T>(
  path: string,
  token: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = (await response.json()) as ApiErrorPayload;
      if (data.fieldErrors && Object.keys(data.fieldErrors).length > 0) {
        message = Object.values(data.fieldErrors).join(', ');
      } else if (data.message) {
        message = data.message;
      }
    } catch {
      // keep fallback message
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function fetchPublicDestinations(): Promise<AdminDestination[]> {
  const res = await fetch(`${API_BASE}/api/destinations`);
  if (!res.ok) throw new Error('Unable to load destinations');
  return (await res.json()) as AdminDestination[];
}

export interface AdminMeResponse {
  uid: string;
  email: string;
  admin: boolean;
}

export function fetchAdminMe(token: string): Promise<AdminMeResponse> {
  return adminRequest<AdminMeResponse>('/api/admin/me', token);
}

export function fetchDashboardOverview(token: string): Promise<DashboardOverview> {
  return adminRequest<DashboardOverview>('/api/admin/dashboard/overview', token);
}

export function fetchRevenueSeries(
  token: string,
  range: '30d' | '90d' | '12m'
): Promise<RevenuePoint[]> {
  return adminRequest<RevenuePoint[]>(`/api/admin/dashboard/revenue?range=${range}`, token);
}

export function fetchAdminBookings(
  token: string,
  filters: { search?: string; status?: string; type?: SearchTab | 'all' }
): Promise<AdminBooking[]> {
  const params = new URLSearchParams();
  if (filters.search?.trim()) params.set('search', filters.search.trim());
  if (filters.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters.type && filters.type !== 'all') params.set('type', filters.type);
  const query = params.toString();
  return adminRequest<AdminBooking[]>(`/api/admin/bookings${query ? `?${query}` : ''}`, token);
}

export function updateAdminBookingStatus(
  token: string,
  id: string,
  status: 'Pending' | 'Confirmed' | 'Cancelled',
  reason?: string
): Promise<AdminBooking> {
  return adminRequest<AdminBooking>(`/api/admin/bookings/${encodeURIComponent(id)}/status`, token, {
    method: 'PATCH',
    body: JSON.stringify({ status, reason }),
  });
}

export function deleteAdminBooking(token: string, id: string): Promise<void> {
  return adminRequest<void>(`/api/admin/bookings/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}

export function fetchAdminDestinations(token: string): Promise<AdminDestination[]> {
  return adminRequest<AdminDestination[]>('/api/admin/destinations', token);
}

export function createAdminDestination(
  token: string,
  payload: DestinationPayload
): Promise<AdminDestination> {
  return adminRequest<AdminDestination>('/api/admin/destinations', token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAdminDestination(
  token: string,
  id: string,
  payload: DestinationPayload
): Promise<AdminDestination> {
  return adminRequest<AdminDestination>(`/api/admin/destinations/${encodeURIComponent(id)}`, token, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteAdminDestination(token: string, id: string): Promise<void> {
  return adminRequest<void>(`/api/admin/destinations/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}

export function fetchAdminCustomers(
  token: string,
  search?: string
): Promise<CustomerSummary[]> {
  const query = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  return adminRequest<CustomerSummary[]>(`/api/admin/customers${query}`, token);
}

export function fetchAdminCustomerDetail(
  token: string,
  customerId: string
): Promise<CustomerDetail> {
  return adminRequest<CustomerDetail>(`/api/admin/customers/${encodeURIComponent(customerId)}`, token);
}

export function fetchAuditLogs(token: string, limit = 50): Promise<AuditLogItem[]> {
  return adminRequest<AuditLogItem[]>(`/api/admin/audit-logs?limit=${limit}`, token);
}
