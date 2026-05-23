import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User, LogOut, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';

const BASE_API = 'http://localhost/miradeweb-api';

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Courses', path: '/courses' },
  { label: 'Enroll Now', path: '/enroll', highlight: true },
  { label: 'About Us', path: '/about' },
];

const AUTH_LINKS = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'My Reports', path: '/reports' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const { data: systemImages } = useQuery({
    queryKey: ['system-images'],
    queryFn: () => apiClient.settings.getSystemImages(),
    staleTime: 10 * 60 * 1000,
    initialData: {},
  });

  const logoSrc = systemImages?.school_logo
    ? `${BASE_API}/${systemImages.school_logo}`
    : '/logo.png';

  const allLinks = user
    ? [...NAV_LINKS, ...AUTH_LINKS]
    : NAV_LINKS.filter(l => l.path !== '/enroll'); // guests see Enroll via CTA, not nav

  return (
    <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src={logoSrc} alt="Miradev Logo" className="w-10 h-10 object-contain" />
            <div className="leading-tight">
              <span className="font-bold text-foreground text-base tracking-tight block font-inter">MIRADEV</span>
              <span className="text-[10px] text-muted-foreground tracking-widest uppercase font-inter">Driving School</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {allLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors font-inter ${
                  link.highlight
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                    : location.pathname === link.path
                    ? 'text-primary bg-primary/5'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-2">
                <Link to="/profile">
                  <Button variant="ghost" size="sm" className="gap-2 font-inter">
                    <User className="w-4 h-4" />
                    <span className="max-w-[120px] truncate">{user.first_name || 'Profile'}</span>
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => logout()}
                  className="gap-1.5 font-inter"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-muted-foreground font-inter"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button
                    size="sm"
                    className="bg-primary text-primary-foreground gap-1.5 font-inter font-semibold"
                  >
                    Register Free
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-muted"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-card px-4 pb-4 pt-2 space-y-1">
          {allLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2.5 rounded-lg text-sm font-medium font-inter ${
                link.highlight
                  ? 'bg-primary text-primary-foreground'
                  : location.pathname === link.path
                  ? 'text-primary bg-primary/5'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <div className="pt-2 border-t border-border space-y-1">
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 text-sm font-medium text-muted-foreground font-inter">
                Profile
              </Link>
              <button onClick={() => logout()} className="block px-3 py-2.5 text-sm font-medium text-destructive text-left w-full font-inter">
                Logout
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-border space-y-1">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="block w-full px-3 py-2.5 text-sm font-medium text-muted-foreground text-left font-inter">
                Sign In
              </Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="block w-full px-3 py-2.5 text-sm font-semibold text-primary text-left font-inter">
                Register Free →
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}