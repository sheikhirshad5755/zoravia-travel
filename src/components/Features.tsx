/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ShieldCheck, Headphones, Award, Compass, Sparkles } from 'lucide-react';

export default function Features() {
  const featuresList = [
    {
      id: "feat-price",
      icon: Award,
      title: "Best Price Guarantee",
      description: "We ensure you get the best deals always."
    },
    {
      id: "feat-support",
      icon: Headphones,
      title: "24/7 Customer Support",
      description: "We're here to help you anytime, anywhere."
    },
    {
      id: "feat-secure",
      icon: ShieldCheck,
      title: "Secure Bookings",
      description: "Your data and payments are 100% safe with us."
    },
    {
      id: "feat-experience",
      icon: Compass,
      title: "Handpicked Experiences",
      description: "Curated tours and hotels for unforgettable trips."
    }
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" id="guarantees-section">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {featuresList.map((item, index) => {
          const IconComponent = item.icon;
          return (
            <div
              key={item.id}
              className="flex items-start gap-3.5 p-4 rounded-2xl bg-white hover:bg-[#f0f7ff]/40 border border-gray-100 hover:border-blue-100/50 transition-all group"
              id={`guarantee-item-${index}`}
            >
              <div className="w-10 h-10 bg-[#e0f0fe]/60 rounded-xl flex items-center justify-center text-primary-500 group-hover:bg-[#e0f0fe] shrink-0 transition-colors">
                <IconComponent className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h5 className="font-semibold text-xs sm:text-sm text-brand-blue-dark">
                  {item.title}
                </h5>
                <p className="text-[11px] text-brand-blue-muted mt-0.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
