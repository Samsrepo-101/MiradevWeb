import React from 'react';
import { Shield, Target, Eye, Users, Award, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

const VALUES = [
  { icon: Shield, title: 'Safety First', description: 'We prioritize road safety in every lesson, ensuring our students develop responsible driving habits.' },
  { icon: Target, title: 'Quality Training', description: 'Our programs meet LTO standards with comprehensive theoretical and practical driving courses.' },
  { icon: Users, title: 'Student-Centered', description: 'We provide a supportive learning environment tailored to each student\'s pace and needs.' },
  { icon: Award, title: 'Certified Excellence', description: 'Our instructors are licensed professionals dedicated to producing competent, confident drivers.' },
];

export default function About() {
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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary/85 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-primary-foreground mb-3">About {schoolName.split(' ')[0] || 'Miradev'}</h1>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto font-inter">
            Your trusted partner in professional driving education
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Story */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-5">Who We Are</h2>
          <p className="text-muted-foreground leading-relaxed mb-4 font-inter">
            {schoolName} is a localized, school-specific driving institution based in {address}. We are committed to modernizing how driving schools operate by transitioning from manual processes to a fully digital management system.
          </p>
          <p className="text-muted-foreground leading-relaxed mb-4 font-inter">
            Our system automates enrollment, course management, student records, certificate issuance, and report generation — ensuring efficiency, accuracy, and transparency for both students and administrators.
          </p>
          <p className="text-muted-foreground leading-relaxed font-inter">
            We offer both Theoretical Driving Course (TDC) and Practical Driving Course (PDC), providing students with the complete training they need to become safe, confident, and responsible drivers.
          </p>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="p-8 rounded-xl bg-primary text-primary-foreground"
          >
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-6 h-6" />
              <h3 className="font-display text-xl font-bold">Our Mission</h3>
            </div>
            <p className="text-primary-foreground/85 leading-relaxed font-inter">
              To provide accessible, high-quality driving education that empowers students with the knowledge and skills needed for safe and responsible driving, supported by a modern digital management platform.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="p-8 rounded-xl border border-border bg-card"
          >
            <div className="flex items-center gap-3 mb-4">
              <Eye className="w-6 h-6 text-primary" />
              <h3 className="font-display text-xl font-bold text-foreground">Our Vision</h3>
            </div>
            <p className="text-muted-foreground leading-relaxed font-inter">
              To be the leading driving school in Camarines Norte, recognized for our commitment to excellence in driver education, innovative digital solutions, and producing the safest drivers on the road.
            </p>
          </motion.div>
        </div>

        {/* Values */}
        <div className="mb-16">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground text-center mb-10">Our Values</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((val, i) => (
              <motion.div
                key={val.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center p-6 rounded-xl border border-border bg-card hover:shadow-lg hover:border-primary/20 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <val.icon className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold text-foreground mb-2 font-inter">{val.title}</h4>
                <p className="text-sm text-muted-foreground font-inter">{val.description}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Contact Info from system_settings */}
        <div className="bg-muted/50 rounded-2xl p-8 sm:p-10">
          <h2 className="font-display text-2xl font-bold text-foreground mb-6 text-center">Contact & Location</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-card border border-border">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm font-inter">Address</p>
                <p className="text-sm text-muted-foreground font-inter">{address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl bg-card border border-border">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm font-inter">Phone</p>
                <p className="text-sm text-muted-foreground font-inter">{phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl bg-card border border-border">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm font-inter">Email</p>
                <p className="text-sm text-muted-foreground font-inter">{email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl bg-card border border-border">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm font-inter">Operating Hours</p>
                <p className="text-sm text-muted-foreground font-inter">{hours}</p>
              </div>
            </div>
          </div>
        </div>

        {/* What We Offer */}
        <div className="mt-16 bg-muted/50 rounded-2xl p-8 sm:p-10">
          <h2 className="font-display text-2xl font-bold text-foreground mb-6 text-center">What We Offer</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {[
              'Theoretical Driving Course (TDC) — 15 hours',
              'Practical Driving Course for 4-Wheel vehicles — 8 hours',
              'Practical Driving Course for Motorcycles — 15 hours',
              'Online enrollment and document submission',
              'Real-time progress tracking and reporting',
              'Automated certificate generation upon completion',
              'Payment recording and financial transparency',
              'Flexible class scheduling with expert instructors',
            ].map(item => (
              <div key={item} className="flex items-start gap-2.5">
                <BookOpen className="w-4 h-4 text-primary mt-1 shrink-0" />
                <span className="text-sm text-foreground font-inter">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}