/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, User, Trash2, ShieldCheck, CreditCard, Clock, Plane, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Booking } from '../types';
import { CheckoutSummary } from '../api/bookings';

interface MyBookingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: Booking[];
  summary?: CheckoutSummary | null;
  isLoading?: boolean;
  isSubmitting?: boolean;
  error?: string | null;
  checkoutMessage?: string | null;
  onCancelBooking: (id: string) => void;
  onConfirmBooking: (id: string) => void;
  onCheckout?: () => void;
}

export default function MyBookingsDrawer({
  isOpen,
  onClose,
  bookings,
  summary,
  isLoading = false,
  isSubmitting = false,
  error = null,
  checkoutMessage = null,
  onCancelBooking,
  onConfirmBooking,
  onCheckout,
}: MyBookingsDrawerProps) {
  const localSubtotal = bookings.reduce((sum, b) => sum + b.price, 0);
  const subtotal = summary ? summary.subtotal : localSubtotal;
  const taxAmount = summary ? summary.taxAmount : Math.round(localSubtotal * 0.07);
  const totalAmount = summary ? summary.totalAmount : Math.round(localSubtotal * 1.07);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0f1e36] z-50 pointer-events-auto"
            id="bookings-backdrop"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-55 flex flex-col pointer-events-auto border-l border-blue-50"
            id="bookings-drawer-panel"
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50/50 to-white">
              <div>
                <h3 className="text-lg font-semibold text-brand-blue-dark font-display flex items-center gap-2">
                  <Plane className="w-5 h-5 text-primary-500 animate-pulse" />
                  My Planned Trips
                </h3>
                <p className="text-xs text-brand-blue-muted">Manage your active reservations</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full text-brand-blue-muted transition-colors"
                id="close-bookings-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {checkoutMessage && (
                <div className="p-3 rounded-xl bg-green-50 border border-green-100 text-green-700 text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{checkoutMessage}</span>
                </div>
              )}

              {isLoading ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4 text-brand-blue-muted">
                  <Loader2 className="w-8 h-8 text-primary-500 animate-spin mb-3" />
                  <p className="text-xs font-medium">Loading your planned trips...</p>
                </div>
              ) : bookings.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-primary-500 mb-4 animate-bounce">
                    <Calendar className="w-8 h-8" />
                  </div>
                  <h4 className="text-base font-semibold text-brand-blue-dark">No Active Trips Booked</h4>
                  <p className="text-xs text-brand-blue-muted mt-2 max-w-xs">
                    Choose a featured destination or use the search field to book high-fidelity flight/hotel tickets instantly!
                  </p>
                </div>
              ) : (
                bookings.map((booking) => (
                  <motion.div
                    key={booking.id}
                    layoutId={`booking-card-${booking.id}`}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="p-4 rounded-xl border border-gray-100 bg-white shadow-sm hover:border-blue-100 transition-colors relative overflow-hidden"
                  >
                    {/* Visual active border */}
                    <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${booking.status === 'Confirmed' ? 'bg-green-500' : 'bg-amber-400'}`} />

                    <div className="pl-2">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="text-[10px] font-bold tracking-wider uppercase bg-blue-50 text-primary-500 px-2 py-0.5 rounded-full">
                            {booking.type}
                          </span>
                          <h4 className="font-semibold text-sm text-brand-blue-dark mt-1">
                            {booking.destinationName}
                          </h4>
                          <span className="text-xs text-brand-blue-muted font-mono block">
                            {booking.location}
                          </span>
                        </div>
                        <span className="font-display font-semibold text-sm text-primary-500">
                          ${booking.price}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-brand-blue-muted border-t border-gray-50 pt-2">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-blue-400" />
                          <span>{booking.date}</span>
                        </div>
                        <div className="flex items-center gap-1.5 justify-end">
                          <User className="w-3.5 h-3.5 text-blue-400" />
                          <span className="truncate">{booking.travelers}</span>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-gray-50 pt-2 text-xs">
                        <span className={`inline-flex items-center gap-1 font-medium ${booking.status === 'Confirmed' ? 'text-green-600' : 'text-amber-600'}`}>
                          <Clock className="w-3.5 h-3.5" />
                          {booking.status}
                        </span>
                        
                        <div className="flex items-center gap-1">
                          {booking.status === 'Pending' && (
                            <button
                              disabled={isSubmitting}
                              onClick={() => onConfirmBooking(booking.id)}
                              className="px-2 py-1 bg-green-50 text-green-700 hover:bg-green-100 disabled:opacity-50 rounded text-[11px] font-semibold transition-colors font-display"
                            >
                              Pay Now
                            </button>
                          )}
                          <button
                            disabled={isSubmitting}
                            onClick={() => onCancelBooking(booking.id)}
                            className="p-1 text-red-400 hover:text-red-500 hover:bg-red-50 disabled:opacity-50 rounded transition-colors"
                            title="Cancel Booking"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer Summary / Checkout */}
            {bookings.length > 0 && (
              <div className="p-6 bg-gradient-to-t from-gray-50 to-white border-t border-gray-100 space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-brand-blue-muted font-medium">Subtotal</span>
                  <span className="text-brand-blue-muted font-semibold">${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between items-center text-sm border-t border-gray-100 pt-2">
                  <span className="text-brand-blue-muted font-medium">Taxes & Fees (7%)</span>
                  <span className="text-brand-blue-muted font-semibold">${taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between items-center text-base border-t border-dashed border-gray-200 pt-3">
                  <span className="font-bold text-brand-blue-dark">Total Investment</span>
                  <span className="font-display font-bold text-lg text-primary-500">
                    ${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="pt-2">
                  <button
                    disabled={isSubmitting}
                    onClick={() => {
                      if (onCheckout) {
                        onCheckout();
                      }
                    }}
                    className="w-full py-3 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:opacity-60 text-white rounded-xl text-center font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                    Complete Secured Checkout
                  </button>
                  <div className="flex items-center justify-center gap-1 text-[10px] text-brand-blue-muted mt-3">
                    <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
                    <span>Secure 128-bit SSL encrypted travel server</span>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
