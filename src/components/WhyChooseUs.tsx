/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Compass, ThumbsUp, CalendarRange, Percent, ArrowRight } from 'lucide-react';

interface WhyChooseUsProps {
  onPlanYourTrip: () => void;
}

export default function WhyChooseUs({ onPlanYourTrip }: WhyChooseUsProps) {
  const points = [
    {
      id: 'point-choices',
      icon: Compass,
      title: 'Wide Range of Choices',
      description: 'Choose from thousands of flights, hotels and tours worldwide.'
    },
    {
      id: 'point-trusted',
      icon: ThumbsUp,
      title: 'Trusted by Travelers',
      description: 'Join millions of happy travelers around the world.'
    },
    {
      id: 'point-flexible',
      icon: CalendarRange,
      title: 'Flexible & Easy Booking',
      description: 'Book with ease and adjust your plans if needed.'
    },
    {
      id: 'point-deals',
      icon: Percent,
      title: 'Exclusive Deals',
      description: 'Get access to exclusive discounts and special offers.'
    }
  ];

  return (
    <section className="bg-white py-16 border-t border-gray-50" id="why-choose-us-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Why Choose and points grid */}
          <div className="lg:col-span-7 space-y-8 text-left" id="why-column-text">
            <div>
              <span className="text-xs font-bold tracking-widest text-primary-500 uppercase block mb-1">Our Credentials</span>
              <h2 className="text-2xl sm:text-4xl font-display font-extrabold text-brand-blue-dark">
                Why Choose <span className="font-cursive text-primary-500 font-medium text-3xl sm:text-4xl inline-block rotate-[-2deg] ml-1">Zoravia Travel?</span>
              </h2>
            </div>

            {/* Grid of four benefits */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {points.map((pt) => {
                const PtIcon = pt.icon;
                return (
                  <div key={pt.id} className="flex gap-4 items-start" id={`credential-${pt.id}`}>
                    <div className="w-10 h-10 bg-[#e0f0fe]/80 rounded-full flex items-center justify-center text-primary-500 shrink-0 shadow-sm border border-blue-100/30">
                      <PtIcon className="w-4.5 h-4.5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm sm:text-base text-brand-blue-dark">
                        {pt.title}
                      </h4>
                      <p className="text-xs text-brand-blue-muted leading-relaxed font-normal">
                        {pt.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Stunning beach adventure banner card */}
          <div className="lg:col-span-5 w-full flex justify-center" id="why-column-banner">
            <motion.div
              whileHover={{ y: -5 }}
              className="relative w-full max-w-md aspect-5/4 rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-slate-100 group cursor-pointer"
              onClick={onPlanYourTrip}
            >
              {/* Luxury tropical beach photo background */}
              <img
                src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&auto=format&fit=crop&q=80"
                alt="Tropical beach adventure"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />

              {/* Contrast Dark Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />

              {/* Text overlays inside banner */}
              <div className="absolute inset-0 p-8 flex flex-col justify-between text-left text-white">
                {/* LET'S GO! pill */}
                <span className="w-max px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-bold tracking-widest uppercase border border-white/25">
                  Let's Go!
                </span>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="font-display font-black text-2xl sm:text-3xl leading-tight drop-shadow-sm">
                      Your Next Adventure Awaits!
                    </h3>
                    <p className="text-xs text-blue-100 drop-shadow-xs font-normal max-w-xs">
                      Discover breathtaking places and create unforgettable memories.
                    </p>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlanYourTrip();
                    }}
                    className="px-6 py-2.5 bg-white text-primary-500 hover:bg-primary-50 hover:text-primary-600 rounded-full font-bold text-xs tracking-wide shadow transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Plan Your Trip</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
