import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';

export default function Footer() {
  const { data: schoolInfo } = useQuery({
    queryKey: ['school-info'],
    queryFn: () => apiClient.settings.getSchoolInfo(),
    staleTime: 5 * 60 * 1000,
    initialData: {},
  });

  const schoolName = schoolInfo?.school_name || 'Miradev Driving School';
  const address = schoolInfo?.school_address || 'Daet, Camarines Norte, Philippines';
  const phone = schoolInfo?.school_contact || '+63 912 345 6789';
  const email = schoolInfo?.school_email || 'info@miradev.com';
  const hours = schoolInfo?.school_operating_hours || 'Mon-Sat: 09:00 AM - 06:00 PM';

  return (
    <footer className="bg-foreground text-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <img src="/logo.png" alt="Miradev Logo" className="w-10 h-10 object-contain" />
              <div>
                <span className="font-bold text-base block font-inter tracking-tight">{schoolName.split(' ')[0]?.toUpperCase() || 'MIRADEV'}</span>
                <span className="text-[10px] text-background/60 tracking-widest uppercase font-inter">Driving School</span>
              </div>
            </div>
            <p className="text-sm text-background/60 leading-relaxed font-inter">
              Professional driving instruction with modern digital management. Your journey to safe driving starts here.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-sm mb-4 font-inter">Quick Links</h4>
            <div className="space-y-2.5">
              {[
                { label: 'Home', path: '/' },
                { label: 'Courses', path: '/courses' },
                { label: 'Enroll Now', path: '/enroll' },
                { label: 'About Us', path: '/about' },
              ].map(link => (
                <Link key={link.path} to={link.path} className="block text-sm text-background/60 hover:text-background transition-colors font-inter">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-sm mb-4 font-inter">Contact Us</h4>
            <div className="space-y-3">
              <div className="flex items-start gap-2.5 text-sm text-background/60 font-inter">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{address}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-background/60 font-inter">
                <Phone className="w-4 h-4 shrink-0" />
                <span>{phone}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-background/60 font-inter">
                <Mail className="w-4 h-4 shrink-0" />
                <span>{email}</span>
              </div>
            </div>
          </div>

          {/* Hours */}
          <div>
            <h4 className="font-semibold text-sm mb-4 font-inter">Office Hours</h4>
            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5 text-sm text-background/60 font-inter">
                <Clock className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{hours}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-background/10 text-center text-xs text-background/40 font-inter">
          © {new Date().getFullYear()} {schoolName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}