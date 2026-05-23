import React from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, BookOpen, CalendarCheck, Award } from 'lucide-react';

const STEPS = [
  {
    icon: ClipboardList,
    step: '01',
    title: 'Apply Online',
    description: 'Fill out the enrollment form, select your course, and upload your required documents — all from your phone or laptop.',
  },
  {
    icon: BookOpen,
    step: '02',
    title: 'Attend Sessions',
    description: 'Join your scheduled theoretical (TDC) and practical (PDC) driving sessions with our licensed instructors.',
  },
  {
    icon: CalendarCheck,
    step: '03',
    title: 'Track Your Progress',
    description: 'Log in to your dashboard anytime to check attendance records, session progress, and remaining requirements.',
  },
  {
    icon: Award,
    step: '04',
    title: 'Get Certified',
    description: 'Once you complete all sessions and pass assessments, receive your official completion certificate digitally.',
  },
];

export default function HowItWorks() {
  return (
    <section className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3">Simple Process</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">How It Works</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            From application to certification, everything is managed digitally in four easy steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-10 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-border to-transparent" />

          {STEPS.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              className="relative flex flex-col items-center text-center px-4"
            >
              {/* Icon circle */}
              <div className="relative w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center mb-6 z-10">
                <step.icon className="w-8 h-8 text-primary" />
                <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
              </div>
              <h3 className="font-semibold text-foreground text-lg mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}