/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ArrowRight, Plane, Sparkles, MapPin, Award } from 'lucide-react';

interface HeroProps {
  onExploreNow: () => void;
}

export default function Hero({ onExploreNow }: HeroProps) {
  return (
    <section className="relative bg-white pt-10 pb-16 md:py-20 overflow-hidden" id="hero-section">
      {/* Absolute decorative blurred ambient spots */}
      <div className="absolute top-1/4 right-0 w-80 h-80 bg-blue-100/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-60 h-60 bg-indigo-50/40 rounded-full blur-2xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-6 space-y-6 text-left" id="hero-text-content">
            {/* Pill Tag */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#f0f7ff] border border-blue-100 rounded-full"
            >
              <Plane className="w-4 h-4 text-primary-500 transform -rotate-45" />
              <span className="text-xs font-bold font-display tracking-widest text-primary-500 uppercase">
                Explore. Dream. Discover.
              </span>
            </motion.div>

            {/* Headline */}
            <div className="space-y-1">
              <motion.h1
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold text-brand-blue-dark tracking-tight leading-[1.1]"
              >
                Discover Amazing
              </motion.h1>
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-4xl sm:text-5xl lg:text-6xl text-primary-500 font-cursive italic font-medium tracking-wide mt-1"
              >
                Places with Us
              </motion.div>
            </div>

            {/* Subheading */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-base sm:text-lg text-brand-blue-muted max-w-xl font-normal leading-relaxed"
            >
              Find the best tours, hotels and flights: everything you need for the perfect trip.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="pt-2 flex flex-wrap items-center gap-4"
            >
              <button
                onClick={onExploreNow}
                className="px-8 py-3.5 bg-primary-500 hover:bg-primary-600 text-white rounded-full font-bold text-sm tracking-wide shadow-lg shadow-blue-500/10 hover:shadow-xl transition-all flex items-center gap-2 cursor-pointer group"
                id="hero-explore-btn"
              >
                Explore Now
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </motion.div>
          </div>

          {/* Right Image/Graphic Card Column */}
          <div className="lg:col-span-6 relative w-full flex justify-center lg:justify-end" id="hero-graphic-content">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', damping: 20, stiffness: 100, delay: 0.2 }}
              className="relative w-full max-w-lg aspect-4/3 rounded-3xl overflow-hidden custom-shadow-lg border-4 border-white bg-slate-100 group"
            >
              {/* Unsplash Santorini background - stunning quality */}
              <img
                src="https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1000&auto=format&fit=crop&q=80"
                alt="Santorini Greece"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />

              {/* Floating Widgets inside Image */}
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
                <div>
                  <div className="flex items-center gap-1 bg-white/25 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase mb-2 w-max border border-white/20">
                    <MapPin className="w-3.5 h-3.5 text-blue-200" />
                    Santorini, Greece
                  </div>
                  <h3 className="font-display font-bold text-xl sm:text-2xl drop-shadow-sm">
                    Stunning Blue Domes
                  </h3>
                  <p className="text-xs text-blue-100 font-medium">Ranked #1 Summer Getaway 2026</p>
                </div>

                <div className="hidden sm:flex flex-col items-center bg-white/95 text-brand-blue-dark px-3 py-2.5 rounded-2xl shadow border border-blue-50">
                  <span className="text-[10px] font-bold text-brand-blue-muted uppercase tracking-wider block text-center">Tours</span>
                  <span className="text-lg font-bold text-primary-500 font-display block leading-none mt-0.5">150+</span>
                  <span className="text-[9px] text-green-600 font-semibold block mt-0.5">Active daily</span>
                </div>
              </div>

              {/* Top-Right Badge */}
              <div className="absolute top-4 right-4 bg-primary-500 text-white flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold shadow-md">
                <Sparkles className="w-3.5 h-3.5 text-yellow-200 animate-spin" />
                <span>Bestseller</span>
              </div>
            </motion.div>

            {/* Floating absolute badge on background */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="absolute -bottom-4 -left-4 bg-white p-4 rounded-2xl border border-gray-100 custom-shadow hidden sm:flex items-center gap-3 max-w-[200px]"
            >
              <div className="w-10 h-10 bg-amber-50 rounded-full flex items-center justify-center text-amber-500">
                <Award className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-brand-blue-dark">Verified Agency</p>
                <p className="text-[10px] text-brand-blue-muted">100% Secure checkouts</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
