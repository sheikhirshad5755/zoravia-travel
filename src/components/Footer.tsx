/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Send, Facebook, Instagram, Twitter, Youtube, Shield, Sparkles, AlertCircle } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address');
      setTimeout(() => setErrorMsg(null), 3000);
      return;
    }
    setErrorMsg(null);
    setIsSubscribed(true);
    setEmail('');
    setTimeout(() => setIsSubscribed(false), 5000);
  };

  return (
    <footer className="w-full bg-primary-500 text-white relative" id="app-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8">
          
          {/* Left Column: Heading, description, and paper airplane decoration */}
          <div className="flex items-start gap-4 text-left max-w-md" id="footer-text">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0 border border-white/10 mt-1">
              <Send className="w-5 h-5 text-white/90 animate-pulse" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-bold text-lg sm:text-xl tracking-tight">
                Subscribe to Our Newsletter
              </h3>
              <p className="text-xs text-blue-100 font-normal leading-relaxed">
                Get the latest travel deals and inspiration straight to your inbox.
              </p>
            </div>
          </div>

          {/* Middle Column: Newsletter input and subscribe button in a form */}
          <div className="flex-1 max-w-md w-full" id="footer-form">
            {isSubscribed ? (
              <div className="p-3 bg-white/10 rounded-2xl border border-white/20 flex items-center gap-2 text-xs font-semibold animate-pulse text-white">
                <Sparkles className="w-4 h-4 text-yellow-200" />
                <span>Thank you for subscribing! Exquisite travel inspirations will arrive shortly at your inbox.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex items-center gap-2 bg-white/10 border border-white/10 focus-within:border-white/30 p-1.5 rounded-2xl transition-all">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="flex-1 bg-transparent px-3 py-2 text-xs text-white placeholder-blue-100/70 border-none outline-none focus:ring-0"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-white text-primary-500 hover:bg-blue-50 font-bold text-xs rounded-xl tracking-wide uppercase transition-all cursor-pointer"
                  >
                    Subscribe
                  </button>
                </div>
                {errorMsg && (
                  <p className="text-[10px] text-yellow-300 font-semibold flex items-center gap-1 pl-2">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errorMsg}
                  </p>
                )}
              </form>
            )}
          </div>

          {/* Right Column: Social link buttons row */}
          <div className="flex items-center gap-2.5 justify-start md:justify-end" id="footer-socials">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 bg-white/10 hover:bg-white text-white hover:text-primary-500 rounded-full flex items-center justify-center transition-all border border-white/10 hover:border-transparent cursor-pointer"
              title="Visit our Facebook"
            >
              <Facebook className="w-4.5 h-4.5" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 bg-white/10 hover:bg-white text-white hover:text-primary-500 rounded-full flex items-center justify-center transition-all border border-white/10 hover:border-transparent cursor-pointer"
              title="Visit our Instagram"
            >
              <Instagram className="w-4.5 h-4.5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 bg-white/10 hover:bg-white text-white hover:text-primary-500 rounded-full flex items-center justify-center transition-all border border-white/10 hover:border-transparent cursor-pointer"
              title="Visit our Twitter"
            >
              <Twitter className="w-4.5 h-4.5" />
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 bg-white/10 hover:bg-white text-white hover:text-primary-500 rounded-full flex items-center justify-center transition-all border border-white/10 hover:border-transparent cursor-pointer"
              title="Visit our YouTube"
            >
              <Youtube className="w-4.5 h-4.5" />
            </a>
          </div>

        </div>

        {/* Brand Copyright and Meta details for high-fidelity look */}
        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between text-[11px] text-blue-100/60 font-sans space-y-3 sm:space-y-0 text-left">
          <p>© 2026 Zoravia Travel Ltd. All rights reserved. Crafted with precision for is7714467@gmail.com</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-white transition-colors cursor-pointer">Terms Of Service</span>
            <span className="hover:text-white transition-colors cursor-pointer">Sitemap</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
