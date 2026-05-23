import React from 'react';
import { motion } from 'framer-motion';

const STATS = [
  { value: '500+', label: 'Students Trained' },
  { value: '3', label: 'Course Types' },
  { value: '98%', label: 'Pass Rate' },
  { value: '5+', label: 'Years of Experience' },
];

export default function StatsSection() {
  return (
    <section className="border-y border-border bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-border">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex flex-col items-center justify-center py-8 px-6 text-center"
            >
              <span className="text-4xl font-bold text-primary mb-1">{stat.value}</span>
              <span className="text-sm text-muted-foreground">{stat.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}