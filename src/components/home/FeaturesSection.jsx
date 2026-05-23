import React from 'react';
import { motion } from 'framer-motion';
import { Smartphone, BarChart3, FileCheck, Award, CreditCard, CalendarDays } from 'lucide-react';

const FEATURES = [
  {
    icon: Smartphone,
    title: 'Mobile-Friendly Enrollment',
    description: 'Apply for courses anytime, anywhere. Upload documents, fill out forms, and submit applications directly from your phone.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Progress Dashboard',
    description: 'Monitor your TDC and PDC session progress, attendance records, and completion percentage in one clear view.',
  },
  {
    icon: FileCheck,
    title: 'Document Management',
    description: 'Submit and track all required documents digitally. Know instantly which requirements are approved, pending, or missing.',
  },
  {
    icon: Award,
    title: 'Digital Certificates',
    description: 'Receive official completion certificates for TDC and PDC courses digitally. Download them anytime from your account.',
  },
  {
    icon: CreditCard,
    title: 'Multiple Payment Options',
    description: 'Pay your enrollment fees via Cash, GCash, or PayMaya — whichever is most convenient for you.',
  },
  {
    icon: CalendarDays,
    title: 'Session Scheduling',
    description: 'View your class schedules, session dates, and receive clear status updates on your enrollment and progress.',
  },
];

export default function FeaturesSection() {
  return (
    <section className="py-24 bg-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3">Built for Students</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Everything Managed in One App</h2>
          <p className="text-white/50 max-w-xl mx-auto">
            No more paperwork, no manual follow-ups. The Miradev portal handles everything from enrollment to certification.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="group p-6 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:border-primary/40 transition-all duration-300"
            >
              <div className="w-11 h-11 rounded-lg bg-primary/20 flex items-center justify-center mb-4 group-hover:bg-primary/30 transition-colors">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-white text-base mb-2">{f.title}</h3>
              <p className="text-sm text-white/50 leading-relaxed">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}