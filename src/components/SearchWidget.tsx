/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plane,
  Building,
  Compass,
  Gift,
  MapPin,
  Calendar,
  User,
  Search,
  ArrowRightLeft,
  ChevronDown,
  Plus,
  Minus,
  Sparkles,
  Star,
  Loader2,
  CheckCircle,
  X
} from 'lucide-react';
import { SearchTab, SearchResult } from '../types';
import { searchResultsMock } from '../data';

interface SearchWidgetProps {
  onAddBooking: (booking: {
    destinationName: string;
    location: string;
    type: SearchTab;
    date: string;
    quantity: number;
    travelers: string;
    price: number;
  }) => void;
}

const POPULAR_AIRPORTS = [
  { code: 'NYC', name: 'New York', label: 'New York (NYC)' },
  { code: 'PAR', name: 'Paris', label: 'Paris, France (CDG)' },
  { code: 'HKT', name: 'Phuket', label: 'Phuket, Thailand (HKT)' },
  { code: 'DPS', name: 'Bali', label: 'Bali, Indonesia (DPS)' },
  { code: 'DXB', name: 'Dubai', label: 'Dubai, UAE (DXB)' },
  { code: 'TYO', name: 'Tokyo', label: 'Tokyo, Japan (NRT)' },
  { code: 'LON', name: 'London', label: 'London, UK (LHR)' },
];

export default function SearchWidget({ onAddBooking }: SearchWidgetProps) {
  const [activeTab, setActiveTab] = useState<SearchTab>('flights');
  const [fromVal, setFromVal] = useState('New York (NYC)');
  const [toVal, setToVal] = useState('Paris, France (CDG)');
  
  // Popovers states
  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);
  const [showTravelersDropdown, setShowTravelersDropdown] = useState(false);

  // Travelers counters
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(1);
  const [infants, setInfants] = useState(0);

  // Dates
  const [departDate, setDepartDate] = useState('2026-06-20');
  const [returnDate, setReturnDate] = useState('2026-06-27');

  // Search Results Simulation
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const swapLocations = () => {
    const temp = fromVal;
    setFromVal(toVal);
    setToVal(temp);
  };

  const incrementCount = (type: 'adults' | 'children' | 'infants') => {
    if (type === 'adults') setAdults(prev => prev + 1);
    if (type === 'children') setChildren(prev => prev + 1);
    if (type === 'infants') setInfants(prev => prev + 1);
  };

  const decrementCount = (type: 'adults' | 'children' | 'infants') => {
    if (type === 'adults' && adults > 1) setAdults(prev => prev - 1);
    if (type === 'children' && children > 0) setChildren(prev => prev - 1);
    if (type === 'infants' && infants > 0) setInfants(prev => prev - 1);
  };

  const getTravelersText = () => {
    const parts = [];
    if (adults > 0) parts.push(`${adults} Adult${adults > 1 ? 's' : ''}`);
    if (children > 0) parts.push(`${children} Child${children > 1 ? 'ren' : ''}`);
    if (infants > 0) parts.push(`${infants} Infant${infants > 1 ? 's' : ''}`);
    return parts.join(', ') || 'Select travelers';
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearching(true);
    setResults(null);

    // Simulate luxury API response fetching matching listings
    setTimeout(() => {
      setSearching(false);
      // Filter mock lists depending on selected tab
      const filtered = searchResultsMock.filter(item => item.type === activeTab);
      setResults(filtered);
    }, 1200);
  };

  const selectResultBooking = (result: SearchResult) => {
    const travelersCount = adults + children + infants;
    onAddBooking({
      destinationName: result.title,
      location: result.subtitle,
      type: result.type,
      date: departDate,
      quantity: travelersCount,
      travelers: getTravelersText(),
      price: result.price * (result.type === 'hotels' ? 3 : 1), // multiply for length of stay if hotel
    });

    setSuccessMsg(`Successfully booked: ${result.title}! Checked into your Planner tab.`);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const tabsConfig = [
    { id: 'flights', label: 'Flights', icon: Plane },
    { id: 'hotels', label: 'Hotels', icon: Building },
    { id: 'tours', label: 'Tours', icon: Compass },
    { id: 'packages', label: 'Packages', icon: Gift },
  ] as const;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-12 relative z-30" id="search-widget-root">
      {/* Outer Card Wrapper */}
      <div className="bg-white rounded-3xl shadow-xl border border-blue-50/50 p-6 md:p-8 custom-shadow-lg">
        {/* Tabs Row */}
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 pb-5 mb-6">
          {tabsConfig.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setActiveTab(t.id);
                  setResults(null); // Clear search when changing tabs
                }}
                className={`relative flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isActive ? 'bg-[#f0f7ff] text-primary-500 shadow-sm' : 'text-brand-blue-muted hover:text-brand-blue-dark hover:bg-gray-50'
                }`}
                id={`search-tab-${t.id}`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-primary-500 animate-pulse' : 'text-brand-blue-muted'}`} />
                <span>{t.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeTabUnderlight"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Dynamic Booking Search Form */}
        <form onSubmit={handleSearch} className="space-y-4" id="search-form-element">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-center">
            {/* From - To Inputs Column */}
            <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 relative">
              {/* From Column */}
              <div className="relative">
                <label className="block text-[10px] font-bold tracking-wider text-brand-blue-muted uppercase mb-1.5 ml-1">From</label>
                <div
                  onClick={() => {
                    setShowFromDropdown(true);
                    setShowToDropdown(false);
                    setShowTravelersDropdown(false);
                  }}
                  className="flex items-center gap-3 bg-gray-50/80 border border-gray-100 rounded-2xl px-4 py-3 cursor-pointer hover:border-blue-200 hover:bg-white transition-all text-left"
                >
                  <MapPin className="w-5 h-5 text-blue-400 shrink-0" />
                  <div className="overflow-hidden">
                    <span className="block text-sm font-bold text-brand-blue-dark truncate">{fromVal}</span>
                    <span className="block text-[10px] text-brand-blue-muted mt-0.5">Departing airport</span>
                  </div>
                </div>

                {/* From Dropdown Autocomplete */}
                <AnimatePresence>
                  {showFromDropdown && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowFromDropdown(false)} />
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 5 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 5 }}
                        className="absolute left-0 mt-2 w-full bg-white rounded-2xl shadow-xl border border-gray-50 z-20 p-3 max-h-60 overflow-y-auto"
                      >
                        <p className="text-[10px] font-bold text-brand-blue-muted uppercase px-2 py-1 tracking-wider border-b border-gray-50 mb-1.5">
                          Select Origin City
                        </p>
                        {POPULAR_AIRPORTS.map((air) => (
                          <button
                            type="button"
                            key={air.code}
                            onClick={() => {
                              setFromVal(air.label);
                              setShowFromDropdown(false);
                            }}
                            className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-blue-50 transition-colors ${
                              fromVal === air.label ? 'text-primary-500 bg-blue-50/20' : 'text-brand-blue-dark'
                            }`}
                          >
                            <span>{air.label}</span>
                            <span className="font-mono text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded uppercase font-bold">{air.code}</span>
                          </button>
                        ))}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              {/* Swap Location Floating Button */}
              <div className="absolute left-1/2 top-[54px] sm:top-[38px] lg:top-[38px] xl:top-[38px] -translate-x-1/2 z-10">
                <button
                  type="button"
                  onClick={swapLocations}
                  className="w-8 h-8 bg-white border border-gray-100 rounded-full flex items-center justify-center text-primary-500 shadow-md hover:shadow-lg hover:border-blue-100 transition-all cursor-pointer transform hover:rotate-180 duration-300"
                  title="Swap Locations"
                >
                  <ArrowRightLeft className="w-4 h-4 transform rotate-90 sm:rotate-0" />
                </button>
              </div>

              {/* To Column */}
              <div className="relative">
                <label className="block text-[10px] font-bold tracking-wider text-brand-blue-muted uppercase mb-1.5 ml-1">To</label>
                <div
                  onClick={() => {
                    setShowToDropdown(true);
                    setShowFromDropdown(false);
                    setShowTravelersDropdown(false);
                  }}
                  className="flex items-center gap-3 bg-gray-50/80 border border-gray-100 rounded-2xl px-4 py-3 cursor-pointer hover:border-blue-200 hover:bg-white transition-all text-left"
                >
                  <MapPin className="w-5 h-5 text-primary-500 shrink-0" />
                  <div className="overflow-hidden">
                    <span className="block text-sm font-bold text-brand-blue-dark truncate">{toVal}</span>
                    <span className="block text-[10px] text-brand-blue-muted mt-0.5">Where to?</span>
                  </div>
                </div>

                {/* To Dropdown Autocomplete */}
                <AnimatePresence>
                  {showToDropdown && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowToDropdown(false)} />
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 5 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 5 }}
                        className="absolute left-0 mt-2 w-full bg-white rounded-2xl shadow-xl border border-gray-50 z-20 p-3 max-h-60 overflow-y-auto"
                      >
                        <p className="text-[10px] font-bold text-brand-blue-muted uppercase px-2 py-1 tracking-wider border-b border-gray-50 mb-1.5">
                          Select Destination
                        </p>
                        {POPULAR_AIRPORTS.map((air) => (
                          <button
                            type="button"
                            key={air.code}
                            onClick={() => {
                              setToVal(air.label);
                              setShowToDropdown(false);
                            }}
                            className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-blue-50 transition-colors ${
                              toVal === air.label ? 'text-primary-500 bg-blue-50/20' : 'text-brand-blue-dark'
                            }`}
                          >
                            <span>{air.label}</span>
                            <span className="font-mono text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded uppercase font-bold">{air.code}</span>
                          </button>
                        ))}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Travel Dates & Counters Columns */}
            <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Depart Column */}
              <div>
                <label className="block text-[10px] font-bold tracking-wider text-brand-blue-muted uppercase mb-1.5 ml-1">Depart</label>
                <div className="relative flex items-center bg-gray-50/80 border border-gray-100 rounded-2xl px-4 py-3 hover:border-blue-200 hover:bg-white transition-all">
                  <Calendar className="w-5 h-5 text-blue-400 shrink-0" />
                  <input
                    type="date"
                    value={departDate}
                    onChange={(e) => setDepartDate(e.target.value)}
                    className="w-full bg-transparent text-sm font-bold text-brand-blue-dark border-none outline-none focus:ring-0 ml-2"
                  />
                </div>
              </div>

              {/* Return Column */}
              <div>
                <label className="block text-[10px] font-bold tracking-wider text-brand-blue-muted uppercase mb-1.5 ml-1">Return</label>
                <div className="relative flex items-center bg-gray-50/80 border border-gray-100 rounded-2xl px-4 py-3 hover:border-blue-200 hover:bg-white transition-all">
                  <Calendar className="w-5 h-5 text-blue-400 shrink-0" />
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full bg-transparent text-sm font-bold text-brand-blue-dark border-none outline-none focus:ring-0 ml-2"
                  />
                </div>
              </div>

              {/* Travelers Counter Button Row */}
              <div className="relative">
                <label className="block text-[10px] font-bold tracking-wider text-brand-blue-muted uppercase mb-1.5 ml-1">Travelers</label>
                <div
                  onClick={() => {
                    setShowTravelersDropdown(true);
                    setShowFromDropdown(false);
                    setShowToDropdown(false);
                  }}
                  className="flex items-center justify-between gap-2 bg-gray-50/80 border border-gray-100 rounded-2xl px-4 py-3 cursor-pointer hover:border-blue-200 hover:bg-white transition-all text-left"
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <User className="w-5 h-5 text-blue-400 shrink-0" />
                    <span className="text-sm font-bold text-brand-blue-dark truncate block leading-none">{getTravelersText()}</span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-brand-blue-muted hover:text-brand-blue-dark" />
                </div>

                {/* Travelers Dropdown */}
                <AnimatePresence>
                  {showTravelersDropdown && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowTravelersDropdown(false)} />
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 5 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 5 }}
                        className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 z-20 p-5 space-y-4"
                      >
                        <p className="text-xs font-bold text-brand-blue-dark border-b border-gray-50 pb-2 mb-2">Configure Passengers</p>
                        
                        {/* Adults Row */}
                        <div className="flex justify-between items-center text-sm">
                          <div>
                            <span className="font-bold text-brand-blue-dark">Adults</span>
                            <span className="block text-[10px] text-brand-blue-muted">Age 13 or above</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => decrementCount('adults')}
                              className="w-7 h-7 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-bold text-brand-blue-dark w-4 text-center text-xs">{adults}</span>
                            <button
                              type="button"
                              onClick={() => incrementCount('adults')}
                              className="w-7 h-7 bg-blue-50 text-primary-500 rounded-full flex items-center justify-center hover:bg-blue-100 transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Children Row */}
                        <div className="flex justify-between items-center text-sm border-t border-gray-50 pt-2">
                          <div>
                            <span className="font-bold text-brand-blue-dark">Children</span>
                            <span className="block text-[10px] text-brand-blue-muted">Ages 2 to 12</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => decrementCount('children')}
                              className="w-7 h-7 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-bold text-brand-blue-dark w-4 text-center text-xs">{children}</span>
                            <button
                              type="button"
                              onClick={() => incrementCount('children')}
                              className="w-7 h-7 bg-blue-50 text-primary-500 rounded-full flex items-center justify-center hover:bg-blue-100 transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Infants Row */}
                        <div className="flex justify-between items-center text-sm border-t border-gray-50 pt-2">
                          <div>
                            <span className="font-bold text-brand-blue-dark">Infants</span>
                            <span className="block text-[10px] text-brand-blue-muted">Under age 2</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => decrementCount('infants')}
                              className="w-7 h-7 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-bold text-brand-blue-dark w-4 text-center text-xs">{infants}</span>
                            <button
                              type="button"
                              onClick={() => incrementCount('infants')}
                              className="w-7 h-7 bg-blue-50 text-primary-500 rounded-full flex items-center justify-center hover:bg-blue-100 transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Apply Trigger */}
                        <button
                          type="button"
                          onClick={() => setShowTravelersDropdown(false)}
                          className="w-full mt-2 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-center text-xs font-bold transition-all"
                        >
                          Apply Count
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Search CTA Button Column */}
            <div className="xl:col-span-2 pt-5 xl:pt-0 self-end">
              <button
                type="submit"
                disabled={searching}
                className="w-full py-4 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-500/80 text-white font-bold text-sm tracking-wide rounded-2xl shadow-lg shadow-blue-500/10 flex items-center justify-center gap-2 cursor-pointer transition-all"
                id="search-widget-submit"
              >
                {searching ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <span>Search</span>
                    <Search className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Dynamic Interactive Booking List Display */}
        <AnimatePresence>
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-4 p-3 bg-green-50 rounded-xl border border-green-200 text-green-700 text-xs font-semibold flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span>{successMsg}</span>
            </motion.div>
          )}

          {results && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-8 border-t border-gray-100 pt-6 space-y-4"
              id="search-results-viewport"
            >
              <div className="flex justify-between items-center px-1">
                <div>
                  <h4 className="font-display font-semibold text-base text-brand-blue-dark flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
                    Optimal Available {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Found
                  </h4>
                  <p className="text-[11px] text-brand-blue-muted mt-0.5">Matching: {fromVal} to {toVal}</p>
                </div>
                <button
                  onClick={() => setResults(null)}
                  className="p-1 hover:bg-gray-100 rounded-full text-brand-blue-muted transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.map((res) => (
                  <div
                    key={res.id}
                    className="p-4 rounded-2xl bg-gray-50/50 hover:bg-white border border-gray-100 hover:border-blue-100 hover:shadow-md transition-all flex items-start gap-4"
                  >
                    <div className="w-10 h-10 bg-[#e0f0fe] rounded-xl flex items-center justify-center text-lg shadow-sm">
                      {res.image}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-1">
                        <h5 className="font-bold text-xs sm:text-sm text-brand-blue-dark truncate">{res.title}</h5>
                        <div className="flex items-center gap-0.5 text-xs text-amber-500 font-bold shrink-0">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          <span>{res.rating}</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-brand-blue-muted mt-0.5 truncate">{res.subtitle}</p>

                      <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-gray-100/60">
                        <div>
                          <span className="text-sm font-display font-bold text-primary-500">${res.price}</span>
                          <span className="text-[10px] text-brand-blue-muted font-mono ml-1">
                            {res.duration ? `• ${res.duration}` : ''}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => selectResultBooking(res)}
                          className="px-3 py-1.5 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-[10px] font-bold tracking-wide uppercase shadow-xs transition-all cursor-pointer"
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
