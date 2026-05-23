import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import {
  ClipboardList, FileText, BarChart3, Award, AlertCircle,
  CheckCircle2, Clock, XCircle, User as UserIcon, Upload, RefreshCw
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useMutation, useQueryClient } from '@tanstack/react-query';

// ── Requirement item definitions ────────────────────────────────────────
const BASE_REQUIREMENT_ITEMS = [
  { key: 'valid_id_status',             label: 'Valid ID',                dateKey: 'valid_id_date',             docKey: 'valid_id' },
  { key: 'birth_certificate_status',    label: 'Birth Certificate (PSA)', dateKey: 'birth_certificate_date',    docKey: 'birth_certificate' },
  { key: 'medical_certificate_status',  label: 'Medical Certificate',     dateKey: 'medical_certificate_date',  docKey: 'medical_certificate' },
];

// Only shown for PDC / DDC courses
const PDC_REQUIREMENT_ITEMS = [
  { key: 'tdc_certificate_status', label: 'TDC Certificate', dateKey: 'tdc_certificate_date', docKey: 'tdc_certificate' },
  { key: 'student_permit_status',  label: 'Student Permit',  dateKey: 'student_permit_date',  docKey: 'student_permit' },
];

// ── Sub-components ───────────────────────────────────────────────────────
function RequirementStatusBadge({ status }) {
  if (!status || status === 'Pending' || status === 'Not Uploaded') {
    return (
      <Badge className="bg-amber-100 text-amber-700 border-amber-200 gap-1 font-inter">
        <Clock className="w-3 h-3" /> Pending
      </Badge>
    );
  }
  if (status === 'Approved') {
    return (
      <Badge className="bg-green-100 text-green-700 border-green-200 gap-1 font-inter">
        <CheckCircle2 className="w-3 h-3" /> Approved
      </Badge>
    );
  }
  if (status === 'Rejected') {
    return (
      <Badge className="bg-red-100 text-red-700 border-red-200 gap-1 font-inter">
        <XCircle className="w-3 h-3" /> Rejected
      </Badge>
    );
  }
  return <Badge variant="outline" className="font-inter">{status}</Badge>;
}

function RequirementRow({ item, requirements, uploadingDoc, onUpload }) {
  const status = requirements[item.key] || 'Pending';
  const dateVal = requirements[item.dateKey];
  return (
    <div
      className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
        status === 'Approved' ? 'bg-green-50/50 border-green-200' :
        status === 'Rejected' ? 'bg-red-50/50 border-red-200' :
        'bg-amber-50/30 border-amber-200/60'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          status === 'Approved' ? 'bg-green-100' :
          status === 'Rejected' ? 'bg-red-100' : 'bg-amber-100'
        }`}>
          {status === 'Approved'
            ? <CheckCircle2 className="w-5 h-5 text-green-600" />
            : status === 'Rejected'
            ? <XCircle className="w-5 h-5 text-red-600" />
            : <Clock className="w-5 h-5 text-amber-600" />}
        </div>
        <div>
          <p className="font-semibold text-foreground text-sm font-inter">{item.label}</p>
          {dateVal && (
            <p className="text-xs text-muted-foreground font-inter">
              Submitted: {format(new Date(dateVal), 'MMM d, yyyy')}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <RequirementStatusBadge status={status} />
        {(status === 'Pending' || status === 'Rejected' || status === 'Not Uploaded') && (
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              className="font-inter text-xs relative overflow-hidden"
              disabled={uploadingDoc === item.docKey}
            >
              {uploadingDoc === item.docKey ? 'Uploading...' : 'Upload'}
              <input
                type="file"
                className="absolute inset-0 opacity-0 cursor-pointer"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => onUpload(item.docKey, e.target.files[0])}
              />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="text-center py-12">
      <div className="w-14 h-14 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-3">
        <AlertCircle className="w-7 h-7 text-muted-foreground/40" />
      </div>
      <p className="text-sm text-muted-foreground font-inter">{message}</p>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────
export default function Reports() {
  const { user } = useAuth();
  const urlParams = new URLSearchParams(window.location.search);
  const initialTab = urlParams.get('tab') || 'attendance';
  const [activeTab, setActiveTab] = useState(initialTab);

  const studentId = user?.student_id;
  const queryClient = useQueryClient();
  const [uploadingDoc, setUploadingDoc] = useState(null);

  // ── Mutations ──────────────────────────────────────────────────────────
  const uploadMutation = useMutation({
    mutationFn: async ({ docKey, file }) =>
      apiClient.student.uploadRequirement(studentId, docKey, file),
    onSuccess: () => {
      toast.success('Document uploaded successfully!');
      queryClient.invalidateQueries({ queryKey: ['requirements', studentId] });
      setUploadingDoc(null);
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to upload document.');
      setUploadingDoc(null);
    },
  });

  const handleRequirementUpload = (docKey, file) => {
    if (!file) return;
    setUploadingDoc(docKey);
    uploadMutation.mutate({ docKey, file });
  };

  // ── Queries ────────────────────────────────────────────────────────────
  const { data: attendanceRaw, isLoading: attendanceLoading } = useQuery({
    queryKey: ['attendance', studentId],
    queryFn: () => apiClient.reports.getAttendance(studentId),
    enabled: !!studentId,
    initialData: [],
  });
  const attendance = Array.isArray(attendanceRaw) ? attendanceRaw : [];

  const { data: certificatesRaw } = useQuery({
    queryKey: ['certificates', studentId],
    queryFn: () => apiClient.reports.getCertificates(studentId),
    enabled: !!studentId,
    initialData: [],
  });
  const certificates = Array.isArray(certificatesRaw) ? certificatesRaw : [];

  const { data: enrollmentsRaw } = useQuery({
    queryKey: ['enrollments-report', studentId],
    queryFn: () => apiClient.enrollment.list(studentId),
    enabled: !!studentId,
    initialData: [],
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
  const enrollments = Array.isArray(enrollmentsRaw) ? enrollmentsRaw : [];

  const { data: requirements } = useQuery({
    queryKey: ['requirements', studentId],
    queryFn: () => apiClient.student.getRequirements(studentId),
    enabled: !!studentId,
    initialData: null,
  });

  // ── Derived state ──────────────────────────────────────────────────────
  // Sort newest-first; prefer non-rejected as the active enrollment
  const sortedEnrollments = [...enrollments].sort((a, b) =>
    new Date(b.date_registered || 0) - new Date(a.date_registered || 0)
  );
  const latestEnrollment =
    sortedEnrollments.find(e => e.enrolled_status !== 'Rejected') ||
    sortedEnrollments[0] ||
    null;
  const enrolledStatus = latestEnrollment?.enrolled_status || '';
  const isRejected = enrolledStatus === 'Rejected';



  // Determine course type for conditional requirements
  const courseType = (
    latestEnrollment?.course_type || latestEnrollment?.course_name || ''
  ).toUpperCase();
  const isPdcOrDdc = courseType.includes('PDC') || courseType.includes('DDC');
  const requirementItems = isPdcOrDdc
    ? [...BASE_REQUIREMENT_ITEMS, ...PDC_REQUIREMENT_ITEMS]
    : BASE_REQUIREMENT_ITEMS;

  // ── Badge helpers ──────────────────────────────────────────────────────
  const attendanceBadge = (status) => {
    const colors = {
      Present: 'bg-green-100 text-green-700 border-green-200',
      Absent:  'bg-red-100 text-red-700 border-red-200',
      Excused: 'bg-amber-100 text-amber-700 border-amber-200',
      Late:    'bg-amber-100 text-amber-700 border-amber-200',
    };
    return (
      <Badge className={`${colors[status] || 'bg-gray-100 text-gray-700'} font-inter`}>
        {status}
      </Badge>
    );
  };

  const certBadge = (status) => {
    const colors = {
      Issued:  'bg-green-100 text-green-700 border-green-200',
      Eligible:'bg-blue-100 text-blue-700 border-blue-200',
      Pending: 'bg-amber-100 text-amber-700 border-amber-200',
      Revoked: 'bg-red-100 text-red-700 border-red-200',
    };
    return (
      <Badge className={`${colors[status] || 'bg-gray-100 text-gray-700'} font-inter`}>
        {status}
      </Badge>
    );
  };

  // ── Rejected guard ─────────────────────────────────────────────────────
  if (isRejected) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-gradient-to-r from-primary to-primary/85 py-10">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary-foreground">Student Reports</h1>
            <p className="text-primary-foreground/70 text-sm mt-1 font-inter">
              View your attendance, documents, progress, and certificates
            </p>
          </div>
        </div>
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-5">
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-3 font-inter">Application Rejected</h2>
          <p className="text-muted-foreground font-inter mb-6">
            Your application had been rejected. Apply again and make sure to submit all requirements.
            Progress, attendance, and requirements tracking will be available once your enrollment is approved.
          </p>
          <Link to="/enroll">
            <Button className="bg-primary text-primary-foreground gap-2 font-semibold font-inter">
              <RefreshCw className="w-4 h-4" /> Apply Again
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // ── Normal view ────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-primary to-primary/85 py-10">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary-foreground">Student Reports</h1>
          <p className="text-primary-foreground/70 text-sm mt-1 font-inter">
            View your attendance, documents, progress, and certificates
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full mb-6 h-auto p-1">
            <TabsTrigger value="attendance"   className="gap-1.5 text-xs sm:text-sm py-2.5 font-inter"><ClipboardList className="w-4 h-4" /> Attendance</TabsTrigger>
            <TabsTrigger value="requirements" className="gap-1.5 text-xs sm:text-sm py-2.5 font-inter"><FileText className="w-4 h-4" /> Requirements</TabsTrigger>
            <TabsTrigger value="progress"     className="gap-1.5 text-xs sm:text-sm py-2.5 font-inter"><BarChart3 className="w-4 h-4" /> Progress</TabsTrigger>
            <TabsTrigger value="certificates" className="gap-1.5 text-xs sm:text-sm py-2.5 font-inter"><Award className="w-4 h-4" /> Certificates</TabsTrigger>
          </TabsList>

          {/* ── Attendance ──────────────────────────────────────────── */}
          <TabsContent value="attendance">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-inter">
                  <ClipboardList className="w-5 h-5 text-primary" /> Attendance Report
                </CardTitle>
                <p className="text-sm text-muted-foreground font-inter">
                  Your session attendance records with instructor information
                </p>
              </CardHeader>
              <CardContent>
                {attendanceLoading ? (
                  <div className="text-center py-12">
                    <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground font-inter">Loading attendance...</p>
                  </div>
                ) : attendance.length === 0 ? (
                  <EmptyState message="No attendance records yet. Records will appear once you start attending sessions." />
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="font-inter font-semibold">Date</TableHead>
                          <TableHead className="font-inter font-semibold">Session Type</TableHead>
                          <TableHead className="font-inter font-semibold">Instructor</TableHead>
                          <TableHead className="font-inter font-semibold">Hours</TableHead>
                          <TableHead className="font-inter font-semibold">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {attendance.map((a, idx) => (
                          <TableRow key={a.attendance_id ?? idx} className="hover:bg-muted/30">
                            <TableCell className="font-inter">
                              {a.session_date
                                ? format(new Date(a.session_date), 'MMM d, yyyy')
                                : '-'}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="font-inter">
                                {a.session_type || '-'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                                  <UserIcon className="w-3.5 h-3.5 text-primary" />
                                </div>
                                <span className="text-sm font-medium font-inter">
                                  {a.instructor_name || 'Not assigned'}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="font-inter font-medium">
                              {a.hours ?? '-'} hrs
                            </TableCell>
                            <TableCell>{attendanceBadge(a.status)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Requirements ────────────────────────────────────────── */}
          <TabsContent value="requirements">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-inter">
                  <FileText className="w-5 h-5 text-primary" /> Requirements Status
                </CardTitle>
                <p className="text-sm text-muted-foreground font-inter">
                  Status of all submitted documents and requirements
                  {isPdcOrDdc && (
                    <span className="ml-1 text-primary font-semibold">(PDC/DDC)</span>
                  )}
                </p>
              </CardHeader>
              <CardContent>
                {!requirements ? (
                  <EmptyState message="No requirements found. Requirements will appear once your enrollment is processed." />
                ) : (
                  <div className="space-y-3">
                    {requirementItems.map((item) => (
                      <RequirementRow
                        key={item.key}
                        item={item}
                        requirements={requirements}
                        uploadingDoc={uploadingDoc}
                        onUpload={handleRequirementUpload}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Progress ────────────────────────────────────────────── */}
          <TabsContent value="progress">
            {enrolledStatus !== 'Enrolled' ? (
              <Card className="border-amber-200 bg-amber-50/30">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <AlertCircle className="w-6 h-6 text-amber-600" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2 text-lg font-inter">Student Progress</h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto font-inter font-medium text-amber-800">
                    There no student progress since you are not yet enrolled
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-inter">
                    <BarChart3 className="w-5 h-5 text-primary" /> Student Progress Report
                  </CardTitle>
                  <p className="text-sm text-muted-foreground font-inter">Track your learning journey</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {sortedEnrollments.filter(e => e.enrolled_status === 'Enrolled').length === 0 ? (
                    <EmptyState message="No active enrollment found. Enroll in a course to track your progress." />
                  ) : (
                    sortedEnrollments
                      .filter(e => e.enrolled_status === 'Enrolled')
                      .map((enrollment) => {
                        const accumulated = parseFloat(enrollment.accumulated_hours) || 0;
                        const duration    = parseFloat(enrollment.course_duration)   || 0;
                        const percent     = duration > 0
                          ? Math.min(Math.round((accumulated / duration) * 100), 100)
                          : 0;
                        const isCompleted = enrollment.progress_status === 'Completed';

                        return (
                          <div key={enrollment.enrollment_id} className="p-5 rounded-xl border border-border bg-card">
                            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                              <h4 className="font-semibold text-foreground font-inter">
                                {enrollment.course_name || enrollment.course_type || 'Course'}
                                {enrollment.license_code ? ` (${enrollment.license_code})` : ''}
                              </h4>
                              <Badge className={`${
                                isCompleted
                                  ? 'bg-green-100 text-green-700 border-green-200'
                                  : 'bg-blue-100 text-blue-700 border-blue-200'
                              } font-inter`}>
                                {enrollment.progress_status || 'Not Started'}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-center mb-4">
                              <div className="p-4 bg-muted/50 rounded-lg">
                                <p className="text-xs text-muted-foreground uppercase mb-1 font-inter tracking-wider">
                                  Accumulated Hours
                                </p>
                                <p className="text-2xl font-bold text-primary font-inter">{accumulated}</p>
                              </div>
                              <div className="p-4 bg-muted/50 rounded-lg">
                                <p className="text-xs text-muted-foreground uppercase mb-1 font-inter tracking-wider">
                                  Course Duration
                                </p>
                                <p className="text-2xl font-bold text-foreground font-inter">{duration} hrs</p>
                              </div>
                            </div>
                            <div>
                              <div className="flex justify-between mb-2">
                                <span className="font-medium text-foreground text-sm font-inter">
                                  Overall Completion
                                </span>
                                <span className="text-sm text-muted-foreground font-inter font-semibold">
                                  {percent}%
                                </span>
                              </div>
                              <Progress value={percent} className="h-3" />
                            </div>
                            {isCompleted && (
                              <div className="mt-4 p-3 rounded-lg bg-green-50 border border-green-200 flex items-center gap-2">
                                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                                <p className="text-sm text-green-700 font-inter font-medium">
                                  Course completed! You may request your certificate from the dashboard.
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ── Certificates ────────────────────────────────────────── */}
          <TabsContent value="certificates">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-inter">
                  <Award className="w-5 h-5 text-primary" /> Certificate Issuance Report
                </CardTitle>
                <p className="text-sm text-muted-foreground font-inter">Your issued certificates</p>
              </CardHeader>
              <CardContent>
                {certificates.length === 0 ? (
                  <EmptyState message="No certificates issued yet. Certificates appear after course completion." />
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="font-inter font-semibold">Type</TableHead>
                          <TableHead className="font-inter font-semibold">Certificate #</TableHead>
                          <TableHead className="font-inter font-semibold">Status</TableHead>
                          <TableHead className="font-inter font-semibold">Issue Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {certificates.map((c, idx) => (
                          <TableRow key={c.certificate_id ?? idx} className="hover:bg-muted/30">
                            <TableCell className="font-medium font-inter">{c.cert_type}</TableCell>
                            <TableCell className="font-inter font-mono text-sm">
                              {c.cert_number || '—'}
                            </TableCell>
                            <TableCell>{certBadge(c.cert_status)}</TableCell>
                            <TableCell className="font-inter">
                              {c.certificate_issuance_date
                                ? format(new Date(c.certificate_issuance_date), 'MMM d, yyyy')
                                : '—'}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
