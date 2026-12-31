/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import SearchWidget from './components/SearchWidget';
import Features from './components/Features';
import Destinations from './components/Destinations';
import WhyChooseUs from './components/WhyChooseUs';
import Footer from './components/Footer';
import MyBookingsDrawer from './components/MyBookingsDrawer';
import ProtectedAdminRoute from './components/auth/ProtectedAdminRoute';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminDestinationsPage from './pages/admin/AdminDestinationsPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminAuditLogsPage from './pages/admin/AdminAuditLogsPage';
import { Booking, SearchTab } from './types';
import { useAuth } from './contexts/AuthContext';
import {
  CheckoutSummary,
  checkoutBookings,
  confirmBooking,
  createBooking,
  deleteBooking,
  fetchBookings,
  fetchBookingSummary,
} from './api/bookings';

function CustomerHomePage() {
  const { user } = useAuth();
  const [isBookingsOpen, setIsBookingsOpen] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [summary, setSummary] = useState<CheckoutSummary | null>(null);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);
  const [isMutatingBooking, setIsMutatingBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setIsLoadingBookings(true);
    setBookingError(null);
    try {
      const [items, checkoutSummary] = await Promise.all([
        fetchBookings(),
        fetchBookingSummary(),
      ]);
      setBookings(items);
      setSummary(checkoutSummary);
    } catch (err) {
      setBookingError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the Zoravia Travel backend service.'
      );
    } finally {
      setIsLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const refreshSummary = useCallback(async () => {
    const checkoutSummary = await fetchBookingSummary();
    setSummary(checkoutSummary);
  }, []);

  const handleAddBooking = async (newB: {
    destinationName: string;
    location: string;
    type: SearchTab;
    date: string;
    quantity: number;
    travelers: string;
    price: number;
  }) => {
    setIsMutatingBooking(true);
    setBookingError(null);
    setCheckoutMessage(null);
    try {
      const created = await createBooking(newB);
      setBookings((prev) => [created, ...prev]);
      await refreshSummary();
      // Automatically open the planner drawer so they get nice instant responsive feedback
      setIsBookingsOpen(true);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'Failed to create booking.'
      );
      setIsBookingsOpen(true);
    } finally {
      setIsMutatingBooking(false);
    }
  };

  const handleCancelBooking = async (id: string) => {
    setIsMutatingBooking(true);
    setBookingError(null);
    setCheckoutMessage(null);
    try {
      await deleteBooking(id);
      setBookings((prev) => prev.filter((b) => b.id !== id));
      await refreshSummary();
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'Failed to cancel booking.'
      );
    } finally {
      setIsMutatingBooking(false);
    }
  };

  const handleConfirmBooking = async (id: string) => {
    setIsMutatingBooking(true);
    setBookingError(null);
    setCheckoutMessage(null);
    try {
      const updated = await confirmBooking(id);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
      await refreshSummary();
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'Failed to confirm booking.'
      );
    } finally {
      setIsMutatingBooking(false);
    }
  };

  const handleCheckout = async () => {
    const pendingIds = bookings
      .filter((b) => b.status === 'Pending')
      .map((b) => b.id);

    if (pendingIds.length === 0) {
      setBookingError('No pending bookings selected for checkout.');
      return;
    }

    setIsMutatingBooking(true);
    setBookingError(null);
    setCheckoutMessage(null);
    try {
      const result = await checkoutBookings(pendingIds, user?.email ?? 'is7714467@gmail.com');
      const confirmedById = new Map(result.bookings.map((b) => [b.id, b]));
      setBookings((prev) =>
        prev.map((b) => confirmedById.get(b.id) ?? b)
      );
      await refreshSummary();
      setCheckoutMessage(result.message);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'Failed to complete checkout.'
      );
    } finally {
      setIsMutatingBooking(false);
    }
  };

  const scrollToSearch = () => {
    document.getElementById('search-widget-root')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col relative overflow-hidden font-sans">
      {/* Navbar navigation line */}
      <Navbar
        onOpenBookings={() => setIsBookingsOpen(true)}
        bookingsCount={bookings.length}
      />

      {/* Main layout contents */}
      <main className="flex-1">
        {/* White background hero content section */}
        <Hero onExploreNow={scrollToSearch} />

        {/* Dynamic Booking tabs and search fields panel */}
        <SearchWidget onAddBooking={handleAddBooking} />

        {/* Security / guarantees icons */}
        <Features />

        {/* Interactive Destinations catalogue cards with popup dialogs */}
        <Destinations onAddBooking={handleAddBooking} />

        {/* Brand arguments and tropical illustration promo card */}
        <WhyChooseUs onPlanYourTrip={scrollToSearch} />
      </main>

      {/* Footer bar containing newsletter form and socials */}
      <Footer />

      {/* Drawer overlay for planning trips */}
      <MyBookingsDrawer
        isOpen={isBookingsOpen}
        onClose={() => setIsBookingsOpen(false)}
        bookings={bookings}
        summary={summary}
        isLoading={isLoadingBookings}
        isSubmitting={isMutatingBooking}
        error={bookingError}
        checkoutMessage={checkoutMessage}
        onCancelBooking={handleCancelBooking}
        onConfirmBooking={handleConfirmBooking}
        onCheckout={handleCheckout}
      />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<CustomerHomePage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedAdminRoute>
            <AdminLayout />
          </ProtectedAdminRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="destinations" element={<AdminDestinationsPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="audit-logs" element={<AdminAuditLogsPage />} />
      </Route>
      <Route path="*" element={<CustomerHomePage />} />
    </Routes>
  );
}
