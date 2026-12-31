/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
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
import LoginModal from './components/auth/LoginModal';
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
  const { user, loading: authLoading, getIdToken } = useAuth();
  const [isBookingsOpen, setIsBookingsOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authPromptMessage, setAuthPromptMessage] = useState<string | null>(null);
  const pendingBookingRef = useRef<{
    destinationName: string;
    location: string;
    type: SearchTab;
    date: string;
    quantity: number;
    travelers: string;
    price: number;
  } | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [summary, setSummary] = useState<CheckoutSummary | null>(null);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const [isMutatingBooking, setIsMutatingBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!user) {
      setBookings([]);
      setSummary(null);
      setBookingError(null);
      setCheckoutMessage(null);
      setIsLoadingBookings(false);
      return;
    }

    setIsLoadingBookings(true);
    setBookingError(null);
    try {
      const token = await getIdToken();
      if (!token) {
        setBookings([]);
        setSummary(null);
        return;
      }
      const [items, checkoutSummary] = await Promise.all([
        fetchBookings(token),
        fetchBookingSummary(token),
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
  }, [user, getIdToken]);

  useEffect(() => {
    if (authLoading) return;
    void loadBookings();
  }, [authLoading, loadBookings]);

  const refreshSummary = useCallback(async (token: string) => {
    const checkoutSummary = await fetchBookingSummary(token);
    setSummary(checkoutSummary);
  }, []);

  const promptLoginForBooking = useCallback((message: string) => {
    setAuthPromptMessage(message);
    setIsAuthModalOpen(true);
  }, []);

  const submitBookingWithToken = useCallback(
    async (
      token: string,
      newB: {
        destinationName: string;
        location: string;
        type: SearchTab;
        date: string;
        quantity: number;
        travelers: string;
        price: number;
      }
    ) => {
      setIsMutatingBooking(true);
      setBookingError(null);
      setCheckoutMessage(null);
      try {
        const created = await createBooking(token, newB);
        setBookings((prev) => [created, ...prev]);
        await refreshSummary(token);
        setIsBookingsOpen(true);
      } catch (err) {
        setBookingError(
          err instanceof Error ? err.message : 'Failed to create booking.'
        );
        setIsBookingsOpen(true);
      } finally {
        setIsMutatingBooking(false);
      }
    },
    [refreshSummary]
  );

  const handleAddBooking = async (newB: {
    destinationName: string;
    location: string;
    type: SearchTab;
    date: string;
    quantity: number;
    travelers: string;
    price: number;
  }) => {
    if (!user) {
      pendingBookingRef.current = newB;
      promptLoginForBooking('Please sign in or create an account to continue your booking.');
      return;
    }

    const token = await getIdToken();
    if (!token) {
      pendingBookingRef.current = newB;
      promptLoginForBooking('Your session expired. Please sign in again to continue your booking.');
      return;
    }

    await submitBookingWithToken(token, newB);
  };

  const handleAuthSuccess = async () => {
    const pending = pendingBookingRef.current;
    pendingBookingRef.current = null;
    setAuthPromptMessage(null);
    if (!pending) return;

    const token = await getIdToken(true);
    if (!token) return;
    await submitBookingWithToken(token, pending);
  };

  const handleCancelBooking = async (id: string) => {
    const token = await getIdToken();
    if (!token) {
      promptLoginForBooking('Please sign in to manage your bookings.');
      return;
    }

    setIsMutatingBooking(true);
    setBookingError(null);
    setCheckoutMessage(null);
    try {
      await deleteBooking(token, id);
      setBookings((prev) => prev.filter((b) => b.id !== id));
      await refreshSummary(token);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'Failed to cancel booking.'
      );
    } finally {
      setIsMutatingBooking(false);
    }
  };

  const handleConfirmBooking = async (id: string) => {
    const token = await getIdToken();
    if (!token) {
      promptLoginForBooking('Please sign in to confirm your bookings.');
      return;
    }

    setIsMutatingBooking(true);
    setBookingError(null);
    setCheckoutMessage(null);
    try {
      const updated = await confirmBooking(token, id);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
      await refreshSummary(token);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'Failed to confirm booking.'
      );
    } finally {
      setIsMutatingBooking(false);
    }
  };

  const handleCheckout = async () => {
    const token = await getIdToken();
    if (!token) {
      promptLoginForBooking('Please sign in to complete checkout.');
      return;
    }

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
      const result = await checkoutBookings(token, pendingIds);
      const confirmedById = new Map(result.bookings.map((b) => [b.id, b]));
      setBookings((prev) =>
        prev.map((b) => confirmedById.get(b.id) ?? b)
      );
      await refreshSummary(token);
      setCheckoutMessage(result.message);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'Failed to complete checkout.'
      );
    } finally {
      setIsMutatingBooking(false);
    }
  };

  const handleOpenBookings = () => {
    if (!user) {
      promptLoginForBooking('Please sign in to view and manage your planned trips.');
      return;
    }
    setIsBookingsOpen(true);
  };

  const scrollToSearch = () => {
    document.getElementById('search-widget-root')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col relative overflow-hidden font-sans">
      {/* Navbar navigation line */}
      <Navbar
        onOpenBookings={handleOpenBookings}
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

      <LoginModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          pendingBookingRef.current = null;
          setAuthPromptMessage(null);
          setIsAuthModalOpen(false);
        }}
        mode="login"
        promptMessage={authPromptMessage}
        onSuccess={() => void handleAuthSuccess()}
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
