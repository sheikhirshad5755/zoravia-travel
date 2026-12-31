/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Phone,
  User,
  Landmark,
  HelpCircle,
  Menu,
  ClipboardList,
  RefreshCw,
  X,
  LogOut,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import LoginModal from './auth/LoginModal';

interface NavbarProps {
  onOpenBookings: () => void;
  bookingsCount: number;
}

export default function Navbar({ onOpenBookings, bookingsCount }: NavbarProps) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [activeLink, setActiveLink] = useState('Home');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginModalMode, setLoginModalMode] = useState<'login' | 'switch'>('login');
  const [currency, setCurrency] = useState<'USD' | 'EUR' | 'GBP'>('USD');

  const userInitials = user?.displayName
    ? user.displayName
        .split(/\s+/)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : null;

  const openLoginModal = (mode: 'login' | 'switch') => {
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);
    setLoginModalMode(mode);
    setIsLoginModalOpen(true);
  };

  const handleLogout = async () => {
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);
    await logout();
    navigate('/', { replace: true });
  };

  const navLinks = [
    'Home',
    'Destinations',
    'Tours',
    'Flights',
    'Hotels',
    'Blog',
    'About Us',
  ];

  return (
    <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-gray-100 z-40 transition-all custom-shadow" id="app-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Left Side: Logo */}
        <div className="flex items-center gap-3" id="app-logo-section">
          <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <svg
              className="w-5 h-5 transform -rotate-12"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </div>
          <div>
            <div className="flex items-center">
              <span className="font-display font-bold text-2xl tracking-tight text-brand-blue-dark">
                Zoravia Travel
              </span>
            </div>
            <div className="text-[9px] font-bold tracking-widest text-primary-500 uppercase mt-[-2px]">
              Travel the World
            </div>
          </div>
        </div>

        {/* Center: Desktop Navigation Nav */}
        <nav className="hidden lg:flex items-center space-x-1" id="desktop-nav">
          {navLinks.map((link) => {
            const isActive = activeLink === link;
            return (
              <button
                key={link}
                onClick={() => {
                  setActiveLink(link);
                  // Scroll to appropriate section if wanted, or just simulate
                  if (link === 'Destinations') {
                    document.getElementById('destinations-section')?.scrollIntoView({ behavior: 'smooth' });
                  } else if (link === 'About Us') {
                    document.getElementById('why-choose-us-section')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className={`relative px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive ? 'text-primary-500 font-semibold' : 'text-brand-blue-muted hover:text-brand-blue-dark'
                }`}
                id={`nav-${link.toLowerCase().replace(' ', '-')}`}
              >
                <span>{link}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    className="absolute bottom-0 left-4 right-4 h-[3px] bg-primary-500 rounded-full"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Side Actions */}
        <div className="hidden md:flex items-center gap-6" id="header-actions">
          {/* Tel action */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-blue-50 rounded-full flex items-center justify-center text-primary-500">
              <Phone className="w-4 h-4" />
            </div>
            <div className="text-left">
              <p className="text-[10px] font-semibold text-brand-blue-muted uppercase tracking-wider">Need Help?</p>
              <a href="tel:+12345678900" className="text-xs font-bold text-brand-blue-dark hover:text-primary-500 transition-colors">
                +1 234 567 8900
              </a>
            </div>
          </div>

          {/* Bookings shortcut tag */}
          <button
            onClick={onOpenBookings}
            className="relative p-2 text-brand-blue-muted hover:text-primary-500 hover:bg-blue-50 rounded-full transition-all cursor-pointer"
            id="open-bookings-shortcut"
            title="My planned trips"
          >
            <ClipboardList className="w-5 h-5" />
            {bookingsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-orange-accent text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold animate-bounce shadow">
                {bookingsCount}
              </span>
            )}
          </button>

          {/* Avatar / Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="w-10 h-10 border-2 border-primary-100 hover:border-primary-500 rounded-full flex items-center justify-center text-primary-500 bg-blue-50/50 hover:bg-blue-50 transition-all cursor-pointer relative"
              id="profile-toggle-btn"
              title={user?.email ? `Account: ${user.email}` : 'Sign in or manage account'}
            >
              {userInitials ? (
                <span className="text-xs font-bold uppercase">{userInitials}</span>
              ) : (
                <User className="w-5 h-5" />
              )}
              {user && (
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
              )}
            </button>

            {/* Profile Menu Popover */}
            <AnimatePresence>
              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 p-5 z-20 space-y-4"
                    id="profile-menu"
                  >
                    <div className="flex items-center gap-3 pb-3 border-b border-gray-50">
                      <div className="w-11 h-11 bg-primary-500 rounded-full flex items-center justify-center text-white text-base font-bold uppercase shrink-0">
                        {userInitials || <User className="w-5 h-5" />}
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="font-semibold text-sm text-brand-blue-dark truncate">
                          {user
                            ? user.displayName || (isAdmin ? 'Admin Account' : 'My Account')
                            : 'Guest'}
                        </h4>
                        <p className="text-xs text-brand-blue-muted truncate">
                          {user?.email || 'Not signed in'}
                        </p>
                      </div>
                    </div>

                    {/* Loyalty Tier */}
                    {user && (
                      <div className="p-3 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 rounded-xl space-y-1 border border-blue-50/50">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-brand-blue-muted font-medium">Gold Member Level</span>
                          <span className="text-primary-500 font-bold uppercase tracking-wide">12,450 pts</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div className="w-3/4 h-full bg-primary-500 rounded-full" />
                        </div>
                      </div>
                    )}

                    {/* Inner Links */}
                    <div className="space-y-1 block text-left">
                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          onOpenBookings();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-brand-blue-dark hover:bg-gray-50 transition-colors text-left cursor-pointer"
                      >
                        <ClipboardList className="w-4 h-4 text-primary-500" />
                        My Reservations ({bookingsCount})
                      </button>
                      <div className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-brand-blue-dark hover:bg-gray-50 transition-colors text-left">
                        <span className="flex items-center gap-2.5">
                          <Landmark className="w-4 h-4 text-primary-500" />
                          Preferred Currency
                        </span>
                        <div className="flex gap-1 bg-gray-100 p-0.5 rounded-md text-[10px]">
                          {(['USD', 'EUR', 'GBP'] as const).map((curr) => (
                            <button
                              key={curr}
                              onClick={() => setCurrency(curr)}
                              className={`px-1.5 py-0.5 rounded cursor-pointer ${currency === curr ? 'bg-white text-primary-500 font-bold shadow-xs' : 'text-gray-500'}`}
                            >
                              {curr}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button
                        onClick={() => alert(
                          user?.email
                            ? `Notifications for your account will use ${user.email}.`
                            : 'Sign in with your email to manage account notifications.'
                        )}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-brand-blue-dark hover:bg-gray-50 transition-colors text-left cursor-pointer"
                      >
                        <HelpCircle className="w-4 h-4 text-primary-500" />
                        Support Help Center
                      </button>

                      <div className="pt-2 mt-2 border-t border-gray-100 space-y-1">
                        {isAdmin ? (
                          <Link
                            to="/admin"
                            onClick={() => setIsProfileOpen(false)}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-primary-600 bg-blue-50 hover:bg-blue-100 transition-colors"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            Admin Panel
                          </Link>
                        ) : (
                          <Link
                            to="/admin/login"
                            onClick={() => setIsProfileOpen(false)}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-brand-blue-dark hover:bg-gray-50 transition-colors"
                          >
                            <ShieldCheck className="w-4 h-4 text-primary-500" />
                            Admin Login
                          </Link>
                        )}

                        {user ? (
                          <>
                            <button
                              onClick={() => openLoginModal('switch')}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-brand-blue-dark hover:bg-gray-50 transition-colors text-left cursor-pointer"
                              id="switch-account-btn"
                            >
                              <RefreshCw className="w-4 h-4 text-primary-500" />
                              Switch Account
                            </button>
                            <button
                              onClick={() => void handleLogout()}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors text-left cursor-pointer"
                              id="logout-btn"
                            >
                              <LogOut className="w-4 h-4" />
                              Logout
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => openLoginModal('login')}
                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-primary-500 hover:bg-primary-600 transition-colors text-left cursor-pointer"
                            id="login-btn"
                          >
                            <LogIn className="w-4 h-4" />
                            Sign In
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile menu and bookings toggle */}
        <div className="flex lg:hidden items-center gap-3">
          <button
            onClick={onOpenBookings}
            className="p-2 text-brand-blue-muted relative rounded-full hover:bg-gray-100"
          >
            <ClipboardList className="w-5 h-5" />
            {bookingsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-orange-accent text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold">
                {bookingsCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-brand-blue-dark hover:bg-gray-100 rounded-full"
            id="mobile-menu-btn"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-gray-100 bg-white overflow-hidden"
            id="mobile-nav-panel"
          >
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <button
                  key={link}
                  onClick={() => {
                    setActiveLink(link);
                    setIsMobileMenuOpen(false);
                    if (link === 'Destinations') {
                      document.getElementById('destinations-section')?.scrollIntoView({ behavior: 'smooth' });
                    } else if (link === 'About Us') {
                      document.getElementById('why-choose-us-section')?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className={`block w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeLink === link ? 'bg-blue-50 text-primary-500 font-bold' : 'text-brand-blue-muted hover:bg-gray-50'
                  }`}
                >
                  {link}
                </button>
              ))}
              <div className="pt-4 border-t border-gray-100 space-y-3 px-4">
                <div className="flex items-center gap-3 text-sm text-brand-blue-dark">
                  <Phone className="w-4 h-4 text-primary-500" />
                  <span className="font-semibold">+1 234 567 8900</span>
                </div>
                <div className="text-xs text-brand-blue-muted">
                  {user?.email ? (
                    <>
                      Signed in as: <span className="font-semibold text-brand-blue-dark">{user.email}</span>
                    </>
                  ) : (
                    <span>Not signed in</span>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  {isAdmin ? (
                    <Link
                      to="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-primary-600 bg-blue-50 hover:bg-blue-100"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Admin Panel
                    </Link>
                  ) : (
                    <Link
                      to="/admin/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-brand-blue-dark bg-gray-50 hover:bg-gray-100"
                    >
                      <ShieldCheck className="w-4 h-4 text-primary-500" />
                      Admin Login
                    </Link>
                  )}
                  {user ? (
                    <>
                      <button
                        onClick={() => openLoginModal('switch')}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-brand-blue-dark bg-gray-50 hover:bg-gray-100 cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4 text-primary-500" />
                        Switch Account
                      </button>
                      <button
                        onClick={() => void handleLogout()}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => openLoginModal('login')}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-primary-500 hover:bg-primary-600 cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      Sign In
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        mode={loginModalMode}
      />
    </header>
  );
}
