'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useState, useEffect } from 'react';

export default function Header() {
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
        ? 'bg-white/70 shadow-xl border-b border-white/40'
        : 'bg-white/60 border-b border-white/30'
        }`}
      style={{
        backdropFilter: 'blur(24px) saturate(200%)',
        WebkitBackdropFilter: 'blur(24px) saturate(200%)',
        boxShadow: scrolled ? '0 8px 32px rgba(0, 0, 0, 0.08)' : '0 4px 16px rgba(0, 0, 0, 0.04)',
      }}
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-gradient-to-br from-brand-primary to-brand-secondary p-[2px] shadow-lg group-hover:shadow-brand-primary/50 transition-all duration-300">
              <div className="w-full h-full bg-white rounded-xl flex items-center justify-center">
                <span className="text-xl font-extrabold bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">
                  M
                </span>
              </div>
            </div>
            <span className="text-xl md:text-2xl font-bold bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent bg-clip-text text-transparent">
              MyCtgHub
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2 lg:gap-4">
            <Link
              href="/search"
              className="px-4 py-2 rounded-full text-gray-700 font-semibold hover:bg-white/50 backdrop-blur-sm transition-all duration-300 hover:scale-105"
            >
              সার্ভিস খুঁজুন
            </Link>

            {status === 'loading' ? (
              <div className="px-4 py-2 rounded-full bg-white/40 backdrop-blur-sm animate-pulse">
                <span className="text-gray-700 font-semibold">লোড হচ্ছে...</span>
              </div>
            ) : session ? (
              <>
                <Link
                  href="/dashboard"
                  className="px-4 py-2 rounded-full text-gray-700 font-semibold hover:bg-white/50 backdrop-blur-sm transition-all duration-300 hover:scale-105"
                >
                  ড্যাশবোর্ড
                </Link>
                {(session.user as any)?.role === 'provider' && (
                  <Link
                    href="/dashboard/provider"
                    className="px-4 py-2 rounded-full text-gray-700 font-semibold hover:bg-white/50 backdrop-blur-sm transition-all duration-300 hover:scale-105"
                  >
                    প্রোভাইডার প্যানেল
                  </Link>
                )}
                {(session.user as any)?.role === 'admin' && (
                  <Link
                    href="/dashboard/admin"
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-red-500 to-pink-500 text-white font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105"
                  >
                    অ্যাডমিন
                  </Link>
                )}
                <div className="px-4 py-2 rounded-full bg-white/40 backdrop-blur-sm border border-white/50">
                  <span className="text-gray-700 text-sm font-semibold">
                    {session.user?.name}
                  </span>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="px-6 py-2 rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300"
                >
                  লগআউট
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="px-6 py-2 rounded-full border-2 border-brand-primary text-brand-primary font-semibold hover:bg-white/50 backdrop-blur-sm transition-all duration-300 hover:scale-105"
                >
                  লগইন
                </Link>
                <Link
                  href="/auth/register"
                  className="px-6 py-2 rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300"
                >
                  সাইন আপ
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-white/40 backdrop-blur-sm border border-white/50 hover:bg-white/60 transition-all duration-300"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden mt-4 pb-4 space-y-2 animate-fade-in">
            <div className="rounded-2xl bg-white/70 backdrop-blur-xl border border-white/50 p-4 space-y-2 shadow-xl">
              <Link
                href="/search"
                className="block px-4 py-3 rounded-xl text-gray-700 font-semibold hover:bg-white/60 backdrop-blur-sm transition-all duration-300"
                onClick={() => setMobileMenuOpen(false)}
              >
                সার্ভিস খুঁজুন
              </Link>

              {status === 'loading' ? (
                <div className="px-4 py-3 rounded-xl bg-white/40 backdrop-blur-sm animate-pulse">
                  <span className="text-gray-700 font-semibold">লোড হচ্ছে...</span>
                </div>
              ) : session ? (
                <>
                  <Link
                    href="/dashboard"
                    className="block px-4 py-3 rounded-xl text-gray-700 font-semibold hover:bg-white/60 backdrop-blur-sm transition-all duration-300"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    ড্যাশবোর্ড
                  </Link>
                  {(session.user as any)?.role === 'provider' && (
                    <Link
                      href="/dashboard/provider"
                      className="block px-4 py-3 rounded-xl text-gray-700 font-semibold hover:bg-white/60 backdrop-blur-sm transition-all duration-300"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      প্রোভাইডার প্যানেল
                    </Link>
                  )}
                  {(session.user as any)?.role === 'admin' && (
                    <Link
                      href="/dashboard/admin"
                      className="block px-4 py-3 rounded-xl bg-gradient-to-r from-red-500 to-pink-500 text-white font-semibold text-center hover:shadow-lg transition-all duration-300"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      অ্যাডমিন
                    </Link>
                  )}
                  <div className="px-4 py-3 rounded-xl bg-white/40 backdrop-blur-sm border border-white/50">
                    <span className="text-gray-700 text-sm font-semibold">{session.user?.name}</span>
                  </div>
                  <button
                    onClick={() => {
                      signOut({ callbackUrl: '/' });
                      setMobileMenuOpen(false);
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold hover:shadow-lg transition-all duration-300"
                  >
                    লগআউট
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className="block px-4 py-3 rounded-xl border-2 border-brand-primary text-brand-primary font-semibold text-center hover:bg-white/50 backdrop-blur-sm transition-all duration-300"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    লগইন
                  </Link>
                  <Link
                    href="/auth/register"
                    className="block px-4 py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold text-center hover:shadow-lg transition-all duration-300"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    সাইন আপ
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
