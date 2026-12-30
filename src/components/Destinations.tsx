/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, ArrowRight, Star, X, Calendar, User, Clock, Check, Send, Sparkles } from 'lucide-react';
import { Destination } from '../types';
import { popularDestinations } from '../data';

interface DestinationsProps {
  onAddBooking: (booking: {
    destinationName: string;
    location: string;
    type: 'flights' | 'hotels' | 'tours' | 'packages';
    date: string;
    quantity: number;
    travelers: string;
    price: number;
  }) => void;
}

export default function Destinations({ onAddBooking }: DestinationsProps) {
  const [selectedDest, setSelectedDest] = useState<Destination | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [selectedDate, setSelectedDate] = useState('2026-06-25');
  const [travelersCount, setTravelersCount] = useState(2);

  const getBadgeColor = (tag: string) => {
    switch (tag) {
      case 'Bestseller':
        return 'bg-amber-500 text-white';
      case 'Popular':
        return 'bg-blue-500 text-white';
      case 'Trending':
        return 'bg-emerald-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const handleBookNow = (dest: Destination) => {
    onAddBooking({
      destinationName: `${dest.name} All-Inclusive Holiday`,
      location: `${dest.location}, ${dest.name}`,
      type: 'packages',
      date: selectedDate,
      quantity: travelersCount,
      travelers: `${travelersCount} Adult${travelersCount > 1 ? 's' : ''}`,
      price: dest.price * travelersCount,
    });

    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setSelectedDest(null);
    }, 1800);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" id="destinations-section">
      {/* Heading Container */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 px-1">
        <div className="text-left">
          {/* Header decoration with dotted line and mini plane */}
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold tracking-widest text-primary-500 uppercase">Top Catalogues</span>
            <div className="hidden sm:flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-blue-300 rounded-full" />
              <span className="w-8 border-t border-dashed border-blue-300" />
              <span className="text-[10px] text-blue-300">✈</span>
            </div>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-brand-blue-dark">
            Popular Destinations
          </h2>
        </div>

        <button
          onClick={() => alert(`Showing thousands of additional destinations from around the world! Use the search filters at the top to search any custom airport or city instantly.`)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-100 hover:border-blue-100/50 hover:bg-blue-50/20 text-xs sm:text-sm font-semibold text-primary-500 transition-all cursor-pointer bg-white"
        >
          <span>View All Destinations</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Grid of 4 beautiful destination cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {popularDestinations.map((dest) => (
          <motion.div
            key={dest.id}
            whileHover={{ y: -6 }}
            className="flex flex-col bg-white rounded-2xl overflow-hidden border border-gray-100/80 custom-shadow hover:shadow-xl transition-all relative cursor-pointer group"
            id={`dest-card-${dest.id}`}
            onClick={() => {
              setSelectedDest(dest);
              setBookingSuccess(false);
            }}
          >
            {/* Tag Pill Accent */}
            <span className={`absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${getBadgeColor(dest.tag)} shadow-sm`}>
              {dest.tag}
            </span>

            {/* Postcard Image Wrapper */}
            <div className="relative aspect-4/3 overflow-hidden bg-slate-100">
              <img
                src={dest.imageUrl}
                alt={dest.location}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
              />
              {/* Cover Gradient shadow */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f1e36]/60 via-transparent to-transparent opacity-80" />
              
              {/* Location floating pin inside Image overlay */}
              <div className="absolute bottom-4 left-4 flex items-center gap-1.5 text-white">
                <MapPin className="w-4 h-4 text-primary-100" />
                <span className="text-xs font-bold leading-tight drop-shadow-sm">
                  {dest.location}
                </span>
              </div>
            </div>

            {/* Bottom card content details */}
            <div className="p-4 flex-1 flex flex-col justify-between text-left">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-base text-brand-blue-dark group-hover:text-primary-500 transition-colors leading-snug">
                    {dest.name}
                  </h3>
                  <p className="text-[11px] text-brand-blue-muted mt-0.5">{dest.duration}</p>
                </div>
                
                <div className="text-right">
                  <span className="text-[10px] text-brand-blue-muted block leading-none">From</span>
                  <span className="font-display font-bold text-base text-[#0f1e36] tracking-tight block">
                    ${dest.price}
                  </span>
                </div>
              </div>

              {/* Extra micro-details for high-fidelity interactive look */}
              <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-0.5 font-bold text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>{dest.rating}</span>
                  <span className="text-brand-blue-muted font-normal">({dest.reviews})</span>
                </div>
                <span className="text-primary-500 font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-0.5">
                  Book Spot
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Destinations Detail Popover Mode Modal */}
      <AnimatePresence>
        {selectedDest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="dest-modal-container">
            {/* Backdrop Blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#0f1e36]"
              onClick={() => setSelectedDest(null)}
            />

            {/* Modal Body Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-gray-100 max-w-2xl w-full z-10 max-h-[90vh] flex flex-col text-left"
              id="destination-details-modal"
            >
              {/* Cover cover with big beautiful photo */}
              <div className="relative h-60 sm:h-72 bg-slate-100 shrink-0">
                <img
                  src={selectedDest.imageUrl}
                  alt={selectedDest.location}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25" />
                
                {/* Close Button */}
                <button
                  onClick={() => setSelectedDest(null)}
                  className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white hover:bg-white/40 p-2 rounded-full transition-colors cursor-pointer"
                  id="close-modal-btn"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Floating Destination Badges */}
                <div className="absolute bottom-6 left-6 text-white">
                  <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${getBadgeColor(selectedDest.tag)} shadow-sm inline-block mb-2.5`}>
                    {selectedDest.tag} • Selected Pack
                  </span>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-blue-200" />
                    <span className="text-xs text-blue-100 font-semibold">{selectedDest.location}</span>
                  </div>
                  <h3 className="font-display font-black text-2xl sm:text-3xl mt-1 drop-shadow-sm">
                    {selectedDest.name}
                  </h3>
                </div>
              </div>

              {/* Scrollable details and booking components */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Summary / Description */}
                <div className="space-y-2">
                  <h4 className="font-display font-bold text-sm text-brand-blue-dark">Destination Overview</h4>
                  <p className="text-xs sm:text-sm text-brand-blue-muted leading-relaxed font-normal">
                    {selectedDest.description}
                  </p>
                </div>

                {/* Grid: Package Highlights & Booking Simulator Form */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-gray-100">
                  {/* Package Highlights Left column */}
                  <div className="space-y-3">
                    <h4 className="font-display font-bold text-sm text-brand-blue-dark flex items-center gap-1">
                      <Clock className="w-4 h-4 text-primary-500" />
                      What's Included ({selectedDest.duration}):
                    </h4>
                    
                    <ul className="space-y-2 text-xs text-brand-blue-muted">
                      {selectedDest.highlights.map((hl, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-4.5 h-4.5 bg-green-50 rounded-full flex items-center justify-center text-green-500 shrink-0 mt-0.5">
                            <Check className="w-3 h-3" />
                          </span>
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Private Booking Checkout Form right column */}
                  <div className="p-4 rounded-2xl bg-[#f0f7ff]/50 border border-blue-50 space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-blue-100/40">
                      <div>
                        <span className="text-[10px] text-brand-blue-muted block">Package Price</span>
                        <span className="font-display font-bold text-lg text-[#0f1e36]">${selectedDest.price} <span className="text-[10px] font-normal text-brand-blue-muted font-sans">/ guest</span></span>
                      </div>
                      <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-blue-100 text-xs font-bold text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        <span>{selectedDest.rating}</span>
                      </div>
                    </div>

                    {bookingSuccess ? (
                      <div className="py-6 flex flex-col items-center justify-center text-center space-y-2">
                        <div className="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-green-500/10 scale-110">
                          <Check className="w-6 h-6" />
                        </div>
                        <h5 className="font-display font-bold text-sm text-green-700">Trip Reserved Successfully!</h5>
                        <p className="text-[10px] text-green-600">Saved to your planned items panel.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {/* Select Date input */}
                        <div>
                          <label className="block text-[9px] font-bold uppercase text-brand-blue-muted mb-1">Departure Date</label>
                          <div className="relative flex items-center bg-white border border-gray-100 rounded-xl px-3 py-2">
                            <Calendar className="w-4 h-4 text-blue-400 shrink-0" />
                            <input
                              type="date"
                              value={selectedDate}
                              onChange={(e) => setSelectedDate(e.target.value)}
                              className="w-full bg-transparent text-xs font-bold text-brand-blue-dark border-none outline-none focus:ring-0 ml-1.5"
                            />
                          </div>
                        </div>

                        {/* Select Passengers count */}
                        <div>
                          <label className="block text-[9px] font-bold uppercase text-brand-blue-muted mb-1">Guests / Passengers</label>
                          <div className="relative flex items-center bg-white border border-gray-100 rounded-xl px-3 py-2">
                            <User className="w-4 h-4 text-blue-400 shrink-0" />
                            <select
                              value={travelersCount}
                              onChange={(e) => setTravelersCount(Number(e.target.value))}
                              className="w-full bg-transparent text-xs font-bold text-brand-blue-dark border-none outline-none focus:ring-0 ml-1.5 cursor-pointer"
                            >
                              <option value={1}>1 Passenger</option>
                              <option value={2}>2 Passengers</option>
                              <option value={3}>3 Passengers</option>
                              <option value={4}>4 Passengers</option>
                              <option value={5}>5 Passengers</option>
                            </select>
                          </div>
                        </div>

                        {/* Summary total investment */}
                        <div className="pt-2 flex justify-between items-center text-xs font-semibold">
                          <span className="text-brand-blue-muted">Total:</span>
                          <span className="font-display text-base font-extrabold text-[#0f1e36]">
                            ${(selectedDest.price * travelersCount).toLocaleString()}
                          </span>
                        </div>

                        {/* Book CTA */}
                        <button
                          onClick={() => handleBookNow(selectedDest)}
                          className="w-full py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl text-xs font-bold text-center shadow hover:shadow-md hover:from-primary-600 hover:to-primary-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-1"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Reserve Trip Spot
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
