import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ClipboardList, FileText, BarChart3, Award, ArrowRight, BookOpen,
  User, Bell, CheckCircle2, AlertCircle, Loader2, Trophy, X,
  XCircle, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

const BASE_URL = 'http://localhost/miradeweb-api';

const REPORT_CARDS = [
  {
    num: 1,
    title: 'Attendance Report',
    description: 'Check when you attended sessions (TDC/PDC) and your instructor details.',
    icon: ClipboardList,
    link: '/reports?tab=attendance',
    color: 'bg-blue-500/10 text-blue-600',
  },
  {
    num: 2,
    title: 'Requirements Status',
    description: 'View what documents (Medical Cert, TDC Certificate, etc.) are submitted or pending.',
    icon: FileText,
    link: '/reports?tab=requirements',
    color: 'bg-amber-500/10 text-amber-600',
  },
  {
    num: 3,
    title: 'Student Progress',
    description: 'Track your learning progress and see if you\'re eligible for certificates.',
    icon: BarChart3,
    link: '/reports?tab=progress',
    color: 'bg-emerald-500/10 text-emerald-600',
  },
  {
    num: 4,
    title: 'Certificate Issuance',
    description: 'View or download issued certificates (TDC/PDC completion).',
    icon: Award,
    link: '/reports?tab=certificates',
    color: 'bg-purple-500/10 text-purple-600',
  },
];

// ── Notification icon + colour by type ──────────────────────────────────
function notifMeta(type) {
  switch (type) {
    case 'certificate_ready':
      return { icon: Trophy, bg: 'bg-green-100', iconColor: 'text-green-600' };
    case 'enrollment_approved':
      return { icon: CheckCircle2, bg: 'bg-blue-100', iconColor: 'text-blue-600' };
    case 'application_rejected':
      return { icon: XCircle, bg: 'bg-red-100', iconColor: 'text-red-600' };
    default:
      return { icon: Bell, bg: 'bg-blue-100', iconColor: 'text-blue-600' };
  }
}

export default function Dashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showNotifications, setShowNotifications] = useState(false);

  const { data: enrollmentsRaw } = useQuery({
    queryKey: ['my-enrollments', user?.student_id],
    queryFn: () => apiClient.enrollment.list(user?.student_id),
    enabled: !!user?.student_id,
    initialData: [],
    staleTime: 0,              // always re-fetch — status changes after reapply
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
  const enrollments = Array.isArray(enrollmentsRaw) ? enrollmentsRaw : [];

  const { data: notificationsRaw } = useQuery({
    queryKey: ['notifications', user?.student_id],
    queryFn: () => apiClient.student.getNotifications(user?.student_id),
    enabled: !!user?.student_id,
    initialData: [],
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
  const notifications = Array.isArray(notificationsRaw) ? notificationsRaw : [];

  const { data: certRequests } = useQuery({
    queryKey: ['cert-requests', user?.student_id],
    queryFn: () => apiClient.student.getCertificateRequests(user?.student_id),
    enabled: !!user?.student_id,
    initialData: [],
  });

  const requestCertMutation = useMutation({
    mutationFn: (data) => apiClient.student.requestCertificate(data),
    onSuccess: () => {
      toast.success('Certificate request submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['cert-requests'] });
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to request certificate.');
    },
  });

  // Always use the most recent enrollment by date_registered.
  // After reapplication the new Pending row will be first (API orders DESC).
  // If somehow the array isn't sorted, sort client-side to be safe.
  const sortedEnrollments = [...enrollments].sort((a, b) => {
    const da = new Date(a.date_registered || 0);
    const db = new Date(b.date_registered || 0);
    return db - da;
  });

  // Prefer the latest non-rejected enrollment so a new application
  // immediately replaces the rejected state without waiting for admin action.
  const latestEnrollment =
    sortedEnrollments.find(e => e.enrolled_status !== 'Rejected') ||
    sortedEnrollments[0] ||
    null;

  const enrolledStatus = latestEnrollment?.enrolled_status || '';
  const isRejected  = enrolledStatus === 'Rejected';
  const isEnrolled  = enrolledStatus === 'Enrolled' || enrolledStatus === 'Completed';
  const isPending   = enrolledStatus === 'Pending';
  const completedEnrollments = sortedEnrollments.filter(e => e.progress_status === 'Completed');
  const unreadCount = notifications.filter(n => !n.is_read).length;

  const hasRequested = (enrollmentId) =>
    Array.isArray(certRequests) &&
    certRequests.some(r => String(r.enrollment_id) === String(enrollmentId));

  const handleRequestCert = (enrollment) => {
    requestCertMutation.mutate({
      student_id: user?.student_id,
      enrollment_id: enrollment.enrollment_id,
    });
  };

  const statusColor = (status) => {
    switch (status) {
      case 'Enrolled':   return 'bg-green-100 text-green-700 border-green-200';
      case 'Completed':  return 'bg-green-100 text-green-700 border-green-200';
      case 'Rejected':   return 'bg-red-100 text-red-700 border-red-200';
      case 'Dropped':    return 'bg-red-100 text-red-700 border-red-200';
      default:           return 'bg-amber-100 text-amber-700 border-amber-200';
    }
  };

  // Header subtitle — reflects current state clearly
  const headerSubtitle = () => {
    if (!latestEnrollment) return "You haven't enrolled in any course yet.";
    const name = latestEnrollment.course_name || latestEnrollment.course_type || 'course';
    if (isEnrolled)  return `Enrolled in ${name} — Welcome aboard!`;
    if (isRejected)  return `${name} — Application Rejected`;
    if (isPending)   return `${name} — Pending Admin Approval`;
    return `${name} — Status: ${enrolledStatus}`;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-primary to-primary/85 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center ring-2 ring-white/30">
                <User className="w-7 h-7 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-primary-foreground font-display">
                  Welcome back, {user?.first_name || 'Student'}!
                </h1>
                <p className="text-primary-foreground/70 text-sm font-inter">{headerSubtitle()}</p>
              </div>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm transition-colors"
                id="notification-bell"
              >
                <Bell className="w-5 h-5 text-primary-foreground" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center font-inter animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── Notification Panel ──────────────────────────────────── */}
        <AnimatePresence>
          {showNotifications && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6"
            >
              <Card className="border-primary/20 shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-lg font-inter">
                      <Bell className="w-5 h-5 text-primary" /> Notifications
                    </CardTitle>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="p-1 rounded hover:bg-muted transition-colors"
                    >
                      <X className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="text-center py-6">
                      <Bell className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground font-inter">No notifications yet.</p>
                    </div>
                  ) : (
                    notifications.map((n, i) => {
                      const meta = notifMeta(n.notification_type);
                      const IconComp = meta.icon;
                      return (
                        <div
                          key={n.notification_id || i}
                          className={`flex items-start gap-3 p-3.5 rounded-lg border transition-colors ${
                            n.is_read ? 'bg-background border-border' : 'bg-primary/5 border-primary/20'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${meta.bg}`}>
                            <IconComp className={`w-4 h-4 ${meta.iconColor}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            {/* Override message for rejected type */}
                            <p className="text-sm text-foreground font-medium font-inter">
                              {n.notification_type === 'application_rejected'
                                ? 'Your application had been rejected, Apply again and make sure to submit all requirement.'
                                : n.message}
                            </p>
                            {n.created_at && (
                              <p className="text-xs text-muted-foreground mt-1 font-inter">
                                {new Date(n.created_at).toLocaleDateString('en-US', {
                                  month: 'short', day: 'numeric', year: 'numeric',
                                })}
                              </p>
                            )}
                          </div>
                          {!n.is_read && (
                            <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-2" />
                          )}
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Rejected Application State ──────────────────────────── */}
        {isRejected && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <Card className="border-red-200 bg-red-50/50">
              <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                  <XCircle className="w-6 h-6 text-red-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-red-800 font-inter text-base">Application Rejected</p>
                  <p className="text-sm text-red-700 mt-1 font-inter">
                    Your application had been rejected. Apply again and make sure to submit all requirements.
                  </p>
                </div>
                <Link to="/enroll">
                  <Button className="bg-red-600 hover:bg-red-700 text-white gap-2 font-semibold font-inter shrink-0">
                    <RefreshCw className="w-4 h-4" /> Apply Again
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* ── Certificate Request for Completed Courses ───────────── */}
        {!isRejected && completedEnrollments.length > 0 && (
          <div className="mb-8 space-y-3">
            {completedEnrollments.map((enrollment) => (
              <motion.div
                key={enrollment.enrollment_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="border-green-200 bg-green-50/50">
                  <CardContent className="p-5 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                        <Trophy className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground font-inter">
                          {enrollment.course_name || enrollment.course_type} — Completed! 🎉
                        </p>
                        <p className="text-xs text-muted-foreground font-inter">
                          You have completed this course.{' '}
                          {!hasRequested(enrollment.enrollment_id) ? 'Request your certificate below.' : ''}
                        </p>
                      </div>
                    </div>
                    {hasRequested(enrollment.enrollment_id) ? (
                      <Badge className="bg-blue-100 text-blue-700 border-blue-200 font-inter">
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Certificate Requested
                      </Badge>
                    ) : (
                      <Button
                        onClick={() => handleRequestCert(enrollment)}
                        disabled={requestCertMutation.isPending}
                        className="bg-green-600 hover:bg-green-700 text-white gap-2 font-semibold font-inter"
                        id={`request-cert-${enrollment.enrollment_id}`}
                      >
                        {requestCertMutation.isPending ? (
                          <><Loader2 className="w-4 h-4 animate-spin" /> Requesting...</>
                        ) : (
                          <><Award className="w-4 h-4" /> Request Certificate</>
                        )}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* ── Enrollment Status Card ───────────────────────────────── */}
        {isEnrolled ? (
          <Card className="mb-8 border-l-4 border-l-green-500 bg-green-50/40">
            <CardContent className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-foreground font-inter">
                    You are now enrolled in Miradev Driving School (
                    {latestEnrollment.course_name || latestEnrollment.course_type}
                    ) course! Good luck on your journey!
                  </p>
                  <p className="text-xs text-muted-foreground font-inter">
                    Enrolled on{' '}
                    {new Date(latestEnrollment.date_registered).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge className="bg-green-100 text-green-700 border-green-200 font-inter">
                  {latestEnrollment.enrolled_status}
                </Badge>
                <Badge variant="outline" className="font-inter">
                  Payment: {latestEnrollment.payment_status || 'Pending'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ) : latestEnrollment && !isRejected ? (
          <Card className="mb-8 border-l-4 border-l-primary">
            <CardContent className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground font-inter">
                    {latestEnrollment.course_name || latestEnrollment.course_type}
                  </p>
                  <p className="text-xs text-muted-foreground font-inter">
                    Registered on{' '}
                    {new Date(latestEnrollment.date_registered).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge className={`${statusColor(latestEnrollment.enrolled_status)} font-inter`}>
                  {latestEnrollment.enrolled_status}
                </Badge>
                <Badge variant="outline" className="font-inter">
                  Payment: {latestEnrollment.payment_status || 'Pending'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ) : !latestEnrollment ? (
          <Card className="mb-8 border-dashed border-2">
            <CardContent className="p-10 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2 text-lg font-inter">No Enrollment Yet</h3>
              <p className="text-sm text-muted-foreground mb-5 max-w-sm mx-auto font-inter">
                Start your driving journey by enrolling in one of our courses.
              </p>
              <Link to="/enroll">
                <Button className="bg-primary text-primary-foreground gap-2 font-semibold px-8">
                  <BookOpen className="w-4 h-4" /> Enroll Now <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : null}

        {/* ── Report Cards — hidden when rejected ─────────────────── */}
        {!isRejected && (
          <>
            <h2 className="text-xl font-bold text-foreground mb-5 font-display">Student Reports</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {REPORT_CARDS.map((card, i) => (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Link to={card.link}>
                    <Card className="hover:shadow-lg hover:border-primary/20 transition-all duration-300 group cursor-pointer h-full">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg ${card.color} flex items-center justify-center`}>
                              <card.icon className="w-5 h-5" />
                            </div>
                            <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center font-inter">
                              {card.num}
                            </span>
                          </div>
                          <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                        </div>
                        <h3 className="font-semibold text-foreground mb-1.5 text-base font-inter">{card.title}</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed font-inter">{card.description}</p>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
