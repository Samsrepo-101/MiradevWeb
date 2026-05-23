import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Shield, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';

const BASE_API = 'http://localhost/miradeweb-api';

export default function HeroSection() {
  const { data: systemImages } = useQuery({
    queryKey: ['system-images'],
    queryFn: () => apiClient.settings.getSystemImages(),
    staleTime: 10 * 60 * 1000,
    initialData: {},
  });

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => apiClient.reports.getCourses(),
    staleTime: 10 * 60 * 1000,
  });

  const heroBg = systemImages?.homepage_banner
    ? `${BASE_API}/${systemImages.homepage_banner}`
    : null; // falls back to CSS gradient only
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-foreground">
      {/* Background pattern */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-foreground via-foreground/95 to-primary/80" />
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20"
          style={{
            backgroundImage: heroBg ? `url(${heroBg})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-transparent to-foreground" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 w-full">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-primary/30 border border-primary/40 text-white px-4 py-1.5 rounded-full text-sm font-medium mb-8"
          >
            <Shield className="w-3.5 h-3.5" />
            LTO-Accredited Driving School · Daet, Camarines Norte
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.08] tracking-tight mb-6"
          >
            Learn to Drive
            <br />
            <span className="text-primary">the Right Way.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-white/65 leading-relaxed mb-10 max-w-lg"
          >
            Enroll online, track your progress, attend sessions, and get your official certificate — all in one place. Start your journey in minutes.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-3 mb-12"
          >
            <Link to="/enroll">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-white text-base px-8 h-13 gap-2 w-full sm:w-auto">
                Apply Now — It's Free
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/courses">
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 text-base px-8 h-13 w-full sm:w-auto bg-transparent">
                Browse Courses
              </Button>
            </Link>
          </motion.div>

          {/* Social proof bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex flex-wrap items-center gap-6 text-sm text-white/50"
          >
            <div className="flex items-center gap-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                ))}
              </div>
              <span>4.9/5 from 200+ students</span>
            </div>
            <div className="h-4 w-px bg-white/20 hidden sm:block" />
            <span>✓ TDC & PDC Available</span>
            <div className="h-4 w-px bg-white/20 hidden sm:block" />
            <span>✓ 100% Digital Process</span>
          </motion.div>
        </div>
      </div>

      {/* Course price pills — bottom right decoration */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 0.4 }}
        className="absolute bottom-16 right-8 hidden lg:flex flex-col gap-3"
      >
        {courses.slice(0, 3).map((c) => (
          <div key={c.course_id || c.course_type} className="flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/15 rounded-xl px-4 py-3">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-white font-medium text-sm">{c.course_type}</span>
            <span className="text-white/50 text-xs">{c.duration_hours} hrs</span>
            <span className="text-primary font-bold ml-2">₱{Number(c.fee).toLocaleString()}</span>
          </div>
        ))}
      </motion.div>
    </section>
  );
}