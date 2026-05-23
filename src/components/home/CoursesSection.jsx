import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Users, CheckCircle2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';

const getCourseStyle = (courseType) => {
  const t = (courseType || '').toUpperCase();
  if (t.includes('PDC') || t.includes('4 WHEEL')) {
    return {
      featured: true,
      tag: 'Most Popular',
      color: 'bg-primary/5 border-primary/25',
      tagColor: 'bg-primary/10 text-primary border-primary/20',
    };
  }
  if (t.includes('2 WHEEL')) {
    return {
      featured: false,
      tag: 'For Riders',
      color: 'bg-orange-50 border-orange-200',
      tagColor: 'bg-orange-100 text-orange-700 border-orange-200',
    };
  }
  return {
    featured: false,
    tag: 'Required First',
    color: 'bg-blue-50 border-blue-200',
    tagColor: 'bg-blue-100 text-blue-700 border-blue-200',
  };
};

export default function CoursesSection() {
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['courses'],
    queryFn: () => apiClient.reports.getCourses(),
    staleTime: 10 * 60 * 1000,
  });

  return (
    <section className="py-24 bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <p className="text-primary text-sm font-semibold tracking-widest uppercase mb-3">LTO-Accredited Courses</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Choose Your Course</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            All courses are designed to meet LTO requirements and prepare you for safe, confident driving.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl border-2 border-border p-6 bg-card animate-pulse h-80" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {courses.map((course, i) => {
              const style = getCourseStyle(course.course_type);
              return (
                <motion.div
                  key={course.course_id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className={`rounded-2xl border-2 p-6 bg-card flex flex-col relative ${style.featured ? 'border-primary shadow-xl shadow-primary/10 scale-[1.02]' : 'border-border'}`}
                >
                  {style.featured && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-primary text-primary-foreground text-xs font-bold px-4 py-1 rounded-full shadow">Most Popular</span>
                    </div>
                  )}

                  <div className="mb-5">
                    <Badge variant="outline" className={`mb-3 text-xs font-semibold ${style.tagColor}`}>{style.tag}</Badge>
                    <h3 className="text-xl font-bold text-foreground mb-2">{course.course_type}</h3>
                    {course.license_code && (
                      <span className="text-xs text-muted-foreground block mb-2 font-inter">
                        License: {course.license_code}
                      </span>
                    )}
                    <p className="text-sm text-muted-foreground leading-relaxed">{course.description}</p>
                  </div>

                  <div className="flex items-center gap-4 mb-5 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-primary" />{course.duration_hours} hours</span>
                    <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-primary" />Limited slots</span>
                  </div>

                  <div className="flex-1" />

                  <div className="pt-5 border-t border-border mt-4">
                    <div className="flex items-end justify-between mb-4">
                      <div>
                        <span className="text-3xl font-bold text-primary">₱{Number(course.fee).toLocaleString()}</span>
                        <span className="text-sm text-muted-foreground ml-1">/ full course</span>
                      </div>
                    </div>
                    <Link to="/enroll">
                      <Button className={`w-full gap-2 ${style.featured ? 'bg-primary text-primary-foreground' : 'bg-foreground text-background hover:bg-foreground/90'}`}>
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