import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '@/api/apiClient';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, BookOpen, ArrowRight, Users } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const data = await apiClient.reports.getCourses();
      setCourses(data);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-muted border-t-primary rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm text-muted-foreground font-inter">Loading courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary/85 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-primary-foreground mb-3">
            Our Driving Courses
          </h1>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto font-inter">
            Miradev offers both Theoretical (TDC) and Practical (PDC) driving courses to prepare you for the road with confidence.
          </p>
        </div>
      </div>

      {/* Courses */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-8">
          {courses.map((course, i) => (
            <motion.div
              key={course.course_id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300"
            >
              <div className="flex flex-col">
                <div className="p-6 lg:p-8">
                  <div className="flex items-start justify-between mb-3 flex-wrap gap-2">
                    <div>
                      <div className="flex gap-2 mb-2 items-center">
                        <Badge className="bg-accent text-accent-foreground font-semibold font-inter">{course.course_type}</Badge>
                        <Badge variant="outline" className="font-inter">{course.license_code}</Badge>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold text-foreground font-inter">{course.course_type} - {course.license_code}</h2>
                    </div>
                    <div className="text-right">
                      <span className="text-3xl font-bold text-primary font-inter">₱{Number(course.fee).toLocaleString()}</span>
                    </div>
                  </div>

                  <p className="text-muted-foreground mb-5 leading-relaxed font-inter">{course.description}</p>

                  <div className="flex flex-wrap gap-4 mb-5 text-sm">
                    <span className="flex items-center gap-1.5 text-muted-foreground font-inter">
                      <Clock className="w-4 h-4 text-primary" /> {course.duration_hours} hours
                    </span>
                    <span className="flex items-center gap-1.5 text-muted-foreground font-inter">
                      <Users className="w-4 h-4 text-primary" /> Enrollment Open
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-5 border-t border-border flex-wrap gap-3">
                    <div className="text-xs text-muted-foreground font-inter">
                      <span className="font-medium">License:</span> {course.license_code}
                    </div>
                    <Link to="/enroll">
                      <Button className="bg-primary text-primary-foreground gap-2 font-semibold font-inter">
                        Enroll in {course.course_type} <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}