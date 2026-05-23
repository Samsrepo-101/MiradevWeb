import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { useAuth } from '@/lib/AuthContext';
import {
  ArrowRight, Shield, Star, ClipboardList, BookOpen,
  CalendarCheck, Award, CheckCircle2, Clock, Users,
  Smartphone, BarChart3, FileCheck, CreditCard, CalendarDays,
  MapPin, Phone, Mail, LayoutDashboard
} from 'lucide-react';

// ─── Data ──────────────────────────────────────────────────────────────
const COURSES = [
  {
    tag: 'Required First',
    title: 'Theoretical Driving Course',
    type: 'TDC',
    description: 'Master traffic rules, road signs, and defensive driving before you hit the road.',
    price: 1800, hours: 15,
    highlights: ['Traffic laws & regulations', 'Road signs and markings', 'Defensive driving', 'First aid basics'],
    featured: false,
  },
  {
    tag: 'Most Popular',
    title: 'Practical Driving — 4 Wheels',
    type: 'PDC_4_Wheels',
    description: 'Hands-on training behind the wheel of a car, from basic control to real-road scenarios.',
    price: 3000, hours: 8,
    highlights: ['Vehicle control & handling', 'Parking & maneuvering', 'Real-road driving', 'Road test prep'],
    featured: true,
  },
  {
    tag: 'For Riders',
    title: 'Practical Driving — 2 Wheels',
    type: 'PDC_2_Wheels',
    description: 'Specialized motorcycle training covering balance, safety, and road navigation.',
    price: 1800, hours: 15,
    highlights: ['Motorcycle handling basics', 'Balance & control', 'Two-wheel road safety', 'Gear protocols'],
    featured: false,
  },
];

const STEPS = [
  { icon: ClipboardList, title: 'Create an Account', desc: 'Sign up and fill out your enrollment form in under 5 minutes.' },
  { icon: BookOpen, title: 'Attend Sessions', desc: 'Join TDC theoretical and PDC practical classes with licensed instructors.' },
  { icon: BarChart3, title: 'Track Progress', desc: 'Monitor attendance, requirements, and completion from your dashboard.' },
  { icon: Award, title: 'Get Certified', desc: 'Receive your certificate after completing your course.' },
];

const FEATURES = [
  { icon: Smartphone, title: 'Online Enrollment', desc: 'Apply from your phone or laptop anytime — no need to visit in person.' },
  { icon: BarChart3, title: 'Progress Dashboard', desc: 'See your TDC & PDC progress, attendance, and remaining requirements at a glance.' },
  { icon: FileCheck, title: 'Document Tracking', desc: "Submit and track all requirements digitally. Know exactly what's approved or pending." },
];

// ─── Sections ──────────────────────────────────────────────────────────
function Hero({ user, heroBg, courses = [] }) {
  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-foreground">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-foreground via-foreground/95 to-primary/80" />
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20"
          style={{ backgroundImage: `url(${heroBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        />
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-transparent to-foreground" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 w-full">
        <div className="max-w-2xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-primary/30 border border-primary/40 text-white px-4 py-1.5 rounded-full text-sm font-medium mb-8">
            <Shield className="w-3.5 h-3.5" />
            LTO-Accredited · Daet, Camarines Norte
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.08] tracking-tight mb-6 font-display">
            Learn to Drive<br /><span className="text-primary">the Right Way.</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-lg text-white/65 leading-relaxed mb-10 max-w-lg font-inter">
            Enroll online, track your progress, attend sessions, and earn your certificate — all managed digitally in one student portal.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-3 mb-14">
            {user ? (
              <Link to="/dashboard">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white text-base px-8 h-12 gap-2 font-semibold">
                  <LayoutDashboard className="w-4 h-4" /> View Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/register">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-white text-base px-8 h-12 gap-2 font-semibold">
                    Create Free Account <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 text-base px-8 h-12 bg-transparent font-medium">
                    Sign In to My Account
                  </Button>
                </Link>
              </>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            className="flex flex-wrap items-center gap-6 text-sm text-white/50 font-inter">
            <div className="flex items-center gap-2">
              <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-accent text-accent" />)}</div>
              <span>4.9/5 from 200+ students</span>
            </div>
            <div className="h-4 w-px bg-white/20 hidden sm:block" />
            <span>✓ TDC & PDC Courses</span>
            <div className="h-4 w-px bg-white/20 hidden sm:block" />
            <span>✓ 100% Digital Process</span>
          </motion.div>
        </div>

        {/* Floating course pills */}
        <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
          className="absolute bottom-16 right-8 hidden lg:flex flex-col gap-3">
          {courses.slice(0, 3).map((c) => (
              <div key={c.course_id || c.course_type} className="flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/15 rounded-xl px-4 py-3">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <span className="text-white font-semibold text-sm font-inter">{c.course_type}</span>
                <span className="text-white/50 text-xs font-inter">{c.duration_hours} hrs</span>
                <span className="text-primary font-bold ml-2 font-inter">₱{Number(c.fee).toLocaleString()}</span>
              </div>
            ))}
        </motion.div>
      </div>
    </section>
  );
}

function Stats() {
  return (
    <section className="border-y border-border bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-border">
          {[{ value: '500+', label: 'Students Trained' }, { value: '3', label: 'Course Types' }, { value: '98%', label: 'Pass Rate' }, { value: '5+', label: 'Years of Experience' }]
            .map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="flex flex-col items-center justify-center py-8 px-6 text-center">
                <span className="text-4xl font-bold text-primary mb-1 font-inter">{s.value}</span>
                <span className="text-sm text-muted-foreground font-inter">{s.label}</span>
              </motion.div>
            ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3 font-inter">Simple Process</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 font-display">How It Works</h2>
          <p className="text-muted-foreground max-w-xl mx-auto font-inter">From registration to certification — four easy steps.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          <div className="hidden lg:block absolute top-10 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-border to-transparent" />
          {STEPS.map((step, i) => (
            <motion.div key={step.title} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="relative flex flex-col items-center text-center px-4">
              <div className="relative w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center mb-6 z-10">
                <step.icon className="w-8 h-8 text-primary" />
                <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center font-inter">{i + 1}</span>
              </div>
              <h3 className="font-semibold text-foreground text-lg mb-2 font-inter">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-inter">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Remove the hardcoded COURSES array entirely ───────────────────────

// ─── Update CoursesSection to accept courses prop ─────────────────────
function CoursesSection({ courses = [], systemImages = {} }) {

  // Map DB course_type to display info
  const getCourseDisplay = (courseType) => {
    switch (courseType?.toUpperCase()) {
      case 'TDC':
        return {
          featured: false,
          imageKey: 'course_image_tdc',
        };
      case 'PDC':
      case 'PDC - 4 WHEELS':
      case 'PDC - 2 WHEELS':
      case 'PDC 4 WHEELS':
      case 'PDC 2 WHEELS':
        return {
          featured: true,
          imageKey: 'course_image_pdc',
        };
      default:
        return {
          featured: false,
          imageKey: null,
        };
    }
  };

  return (
    <section className="py-24 bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3 font-inter">LTO-Accredited</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 font-display">Choose Your Course</h2>
          <p className="text-muted-foreground max-w-xl mx-auto font-inter">
            All courses meet LTO requirements and prepare you for safe, confident driving.
          </p>
        </div>

        {courses.length === 0 ? (
          // Loading skeleton
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl border-2 border-border p-6 bg-card animate-pulse">
                <div className="h-4 bg-muted rounded w-1/3 mb-4" />
                <div className="h-6 bg-muted rounded w-2/3 mb-3" />
                <div className="h-4 bg-muted rounded w-full mb-2" />
                <div className="h-4 bg-muted rounded w-4/5 mb-6" />
                <div className="h-10 bg-muted rounded w-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {courses.map((course, i) => {
              const display = getCourseDisplay(course.course_type);
              return (
                <motion.div
                  key={course.course_id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className={`rounded-2xl border-2 p-6 bg-card flex flex-col relative ${
                    display.featured
                      ? 'border-primary shadow-xl shadow-primary/10 scale-[1.02]'
                      : 'border-border'
                  }`}
                >
                  {display.featured && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-primary text-primary-foreground text-xs font-bold px-4 py-1 rounded-full shadow font-inter">
                        Most Popular
                      </span>
                    </div>
                  )}

                  <Badge variant="outline" className="mb-3 w-fit text-xs font-inter">
                    {course.course_type}
                  </Badge>
                  <h3 className="text-xl font-bold text-foreground mb-1 font-inter">{course.course_type}</h3>

                  {/* License code badge */}
                  {course.license_code && (
                    <span className="text-xs text-muted-foreground mb-2 font-inter">
                      License: {course.license_code}
                    </span>
                  )}

                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed font-inter">
                    {course.description}
                  </p>

                  <div className="flex items-center gap-4 mb-5 text-sm text-muted-foreground font-inter">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-primary" />
                      {/* duration_hours from DB */}
                      {course.duration_hours} hours
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-primary" />
                      Limited slots
                    </span>
                  </div>
                  
                  <div className="flex-1" />

                  <div className="pt-5 border-t border-border">
                    <div className="flex items-end justify-between mb-4">
                      {/* fee from DB — no hardcoding */}
                      <span className="text-3xl font-bold text-primary font-inter">
                        ₱{Number(course.fee).toLocaleString()}
                      </span>
                      <span className="text-sm text-muted-foreground font-inter">/ full course</span>
                    </div>
                    <Link to="/enroll">
                      <Button
                        className={`w-full gap-2 font-semibold ${
                          display.featured
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-foreground text-background hover:bg-foreground/90'
                        }`}
                      >
                        Enroll in This Course <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function Features() {
  return (
    <section className="py-24 bg-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3 font-inter">Built for Students</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 font-display">Everything in One Portal</h2>
          <p className="text-white/50 max-w-xl mx-auto font-inter">No paperwork. No manual follow-ups. Manage everything from enrollment to certification digitally.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              className="group p-6 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-primary/40 transition-all duration-300">
              <div className="w-11 h-11 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-white text-base mb-2 font-inter">{f.title}</h3>
              <p className="text-sm text-white/50 leading-relaxed font-inter">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AuthCTA({ user, schoolInfo }) {
  const address = schoolInfo?.school_address || 'Daet, Camarines Norte, Philippines';
  const phone = schoolInfo?.school_contact || '+63 912 345 6789';
  const email = schoolInfo?.school_email || 'info@miradev.com';
  const hours = schoolInfo?.school_operating_hours || 'Mon–Fri 8AM–5PM · Sat 8AM–12PM';

  return (
    <section className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-primary rounded-3xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Left */}
            <div className="p-10 sm:p-14 flex flex-col justify-center">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 leading-tight font-display">
                Ready to Get Your Driver's License?
              </h2>
              <p className="text-white/70 mb-8 text-base leading-relaxed max-w-md font-inter">
                {user
                  ? 'You already have an account! Head to your dashboard to manage your enrollment and track your progress.'
                  : 'Create your free student account and start the enrollment process today. It takes less than 5 minutes.'}
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                {user ? (
                  <Link to="/dashboard">
                    <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold px-8 gap-2 w-full sm:w-auto">
                      <LayoutDashboard className="w-4 h-4" /> View Dashboard
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/register">
                      <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold px-8 gap-2 w-full sm:w-auto">
                        Create Free Account <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Link to="/login">
                      <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 bg-transparent px-8 w-full sm:w-auto font-medium">
                        Sign In
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
            {/* Right */}
            <div className="bg-black/20 p-10 sm:p-14 flex flex-col justify-center gap-5">
              <p className="text-white font-semibold text-lg mb-2 font-inter">Have questions? Reach us at:</p>
              <div className="flex items-start gap-3 text-white/80 font-inter"><MapPin className="w-5 h-5 mt-0.5 shrink-0 text-white/50" /><span>{address}</span></div>
              <div className="flex items-center gap-3 text-white/80 font-inter"><Phone className="w-5 h-5 shrink-0 text-white/50" /><span>{phone}</span></div>
              <div className="flex items-center gap-3 text-white/80 font-inter"><Mail className="w-5 h-5 shrink-0 text-white/50" /><span>{email}</span></div>
              <div className="mt-4 pt-4 border-t border-white/15 text-sm text-white/50 font-inter">Office hours: {hours}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────
export default function Landing() {
  const { user } = useAuth();

  const { data: schoolInfo } = useQuery({
    queryKey: ['school-info'],
    queryFn: () => apiClient.settings.getSchoolInfo(),
    staleTime: 5 * 60 * 1000,
    initialData: {},
  });

  const { data: systemImages } = useQuery({
    queryKey: ['system-images'],
    queryFn: () => apiClient.settings.getSystemImages(),
    staleTime: 5 * 60 * 1000,
    initialData: {},
  });

  // ── NEW: fetch courses from DB ──────────────────────────────────────
  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => apiClient.reports.getCourses(),
    staleTime: 10 * 60 * 1000,
  });

  const heroBg = systemImages?.homepage_banner
    ? `http://localhost/miradeweb-api/${systemImages.homepage_banner}`
    : 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=900&q=80';

  return (
    <>
      <Hero user={user} heroBg={heroBg} courses={courses} />
      <Stats />
      <HowItWorks />
      {/* Pass live courses from DB */}
      <CoursesSection courses={courses} systemImages={systemImages} />
      <Features />
      <AuthCTA user={user} schoolInfo={schoolInfo} />
    </>
  );
}