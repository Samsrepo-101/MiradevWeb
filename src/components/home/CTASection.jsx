import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, MapPin, Phone, Mail } from 'lucide-react';

export default function CTASection() {
  return (
    <section className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-primary rounded-3xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Left — CTA */}
            <div className="p-10 sm:p-14 flex flex-col justify-center">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 leading-tight">
                Ready to Get Your Driver's License?
              </h2>
              <p className="text-white/70 mb-8 text-base leading-relaxed max-w-md">
                Join hundreds of students who have started their driving journey with Miradev. Enrollment takes less than 5 minutes.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link to="/enroll">
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold px-8 gap-2 w-full sm:w-auto">
                    Start Your Application
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/courses">
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 bg-transparent px-8 w-full sm:w-auto">
                    See All Courses
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right — Contact info */}
            <div className="bg-black/20 p-10 sm:p-14 flex flex-col justify-center gap-5">
              <p className="text-white font-semibold text-lg mb-2">Have questions? Reach us at:</p>
              <div className="flex items-start gap-3 text-white/80">
                <MapPin className="w-5 h-5 mt-0.5 shrink-0 text-white/50" />
                <span>Daet, Camarines Norte, Philippines</span>
              </div>
              <div className="flex items-center gap-3 text-white/80">
                <Phone className="w-5 h-5 shrink-0 text-white/50" />
                <span>+63 912 345 6789</span>
              </div>
              <div className="flex items-center gap-3 text-white/80">
                <Mail className="w-5 h-5 shrink-0 text-white/50" />
                <span>info@miradev.com</span>
              </div>
              <div className="mt-4 pt-4 border-t border-white/15 text-sm text-white/50">
                Office hours: Mon–Fri, 8AM–5PM · Sat, 8AM–12PM
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}