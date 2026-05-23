import React, { useState, useEffect } from 'react';
import { apiClient } from '@/api/apiClient';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, CheckCircle2, Loader2, AlertCircle, Lock, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';

export default function Enroll() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    course_id: '', 
    license_code: user?.license_code || '',
    payment_method: '',
  });
  const [files, setFiles] = useState({ medical: null, id: null, psa: null, receipt: null });
  const [uploading, setUploading] = useState({});

  // Fetch student enrollments to check TDC completion
  const { data: enrollmentsRaw, isLoading: isLoadingEnrollments } = useQuery({
    queryKey: ['my-enrollments-enroll', user?.student_id],
    queryFn: () => apiClient.enrollment.list(user?.student_id),
    enabled: !!user?.student_id,
    initialData: [],
  });
  const enrollments = Array.isArray(enrollmentsRaw) ? enrollmentsRaw : [];

  // Check if TDC is completed
  const hasTdcCompleted = enrollments.some(
    e => e.course_name && e.course_name.toUpperCase() === 'TDC' && e.progress_status === 'Completed'
  );

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const data = await apiClient.reports.getCourses();
      setCourses(data);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    }
  };

  const isPdcCourse = (course) => {
    const t = (course.course_type || '').toUpperCase();
    return t.includes('PDC') || t.includes('DDC');
  };

  const selectedCourse = courses.find(c => c.course_id === form.course_id);
  const isPdcSelected = selectedCourse && isPdcCourse(selectedCourse);

  const updateField = (field, value) => setForm(p => ({ ...p, [field]: value }));

  const handleFileUpload = async (key, file) => {
    // Just store the File object to upload upon submission
    setFiles(p => ({ ...p, [key]: file }));
  };

  const handleSubmit = async () => {
    if (!form.course_id || !form.payment_method) {
      toast.error('Please select a course and payment method.');
      return;
    }

    if (isPdcSelected && !files.tdc_certificate) {
      toast.error('TDC Certificate is required for PDC/DDC enrollment.');
      return;
    }

    setLoading(true);
    try {
      // Create enrollment first
      await apiClient.enrollment.create({
        student_id: user?.student_id,
        course_id: form.course_id,
        license_code: selectedCourse?.license_code || '',
        payment_method: form.payment_method,
      });

      // Upload selected files
      const uploadPromises = [];
      for (const [key, file] of Object.entries(files)) {
        if (file instanceof File) {
          // Map local keys to DB document_type
          const docMap = {
            medical: 'medical_certificate',
            id: 'valid_id',
            psa: 'birth_certificate',
            tdc_certificate: 'tdc_certificate',
            student_permit: 'student_permit',
            receipt: 'receipt',
          };
          const docType = docMap[key];
          if (docType) {
            uploadPromises.push(apiClient.student.uploadRequirement(user?.student_id, docType, file));
          }
        }
      }
      
      if (uploadPromises.length > 0) {
        await Promise.allSettled(uploadPromises);
      }

      setLoading(false);
      setSubmitted(true);
      toast.success('Enrollment submitted successfully!');
    } catch (error) {
      console.error("Enrollment error:", error);
      toast.error(error.message || 'Enrollment failed');
      setLoading(false);
    }
  };

  const sortedEnrollments = [...enrollments].sort((a, b) =>
    new Date(b.date_registered || 0) - new Date(a.date_registered || 0)
  );
  const latestEnrollment = sortedEnrollments[0] || null;
  const isPending = latestEnrollment?.enrolled_status === 'Pending';
  const isEnrolledActive = latestEnrollment?.enrolled_status === 'Enrolled' && latestEnrollment?.progress_status !== 'Completed';
  const isLocked = isPending || isEnrolledActive;

  if (isLoadingEnrollments) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-inter">Checking enrollment status...</p>
        </div>
      </div>
    );
  }

  if (isLocked) {
    const title = isPending ? "Enrollment Pending" : "Active Enrollment";
    const description = isPending
      ? "Your enrollment application is currently pending admin approval. You will be able to enroll again if your application is rejected or once you complete the course."
      : "You are currently enrolled in an active course. You cannot enroll in another course until you have completed your current one.";

    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="max-w-lg w-full text-center">
          <CardContent className="pt-10 pb-8 space-y-4">
            <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center mx-auto">
              <Lock className="w-10 h-10 text-amber-600" />
            </div>
            <h2 className="text-2xl font-bold text-foreground font-display">{title}</h2>
            <p className="text-muted-foreground font-inter">
              {description}
            </p>
            <Button onClick={() => window.location.href = '/dashboard'} className="bg-primary text-primary-foreground mt-4 font-semibold font-inter">
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="max-w-lg w-full text-center">
          <CardContent className="pt-10 pb-8 space-y-4">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-foreground font-display">Enrollment Submitted!</h2>
            <p className="text-muted-foreground font-inter">
              Your application has been submitted and is pending admin approval. You will receive a notification once your enrollment is reviewed.
            </p>
            <Button onClick={() => window.location.href = '/dashboard'} className="bg-primary text-primary-foreground mt-4 font-semibold font-inter">
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-primary to-primary/85 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="font-display text-3xl font-bold text-primary-foreground mb-2">Enroll Now</h1>
          <p className="text-primary-foreground/80 font-inter">Join Miradev Driving School and start your journey to becoming a safe and confident driver</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="space-y-8">
          {/* Personal Info (Read-only) */}
          <Card>
            <CardHeader><CardTitle className="text-primary font-inter">Personal Information</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><Label className="font-inter">Full Name</Label><Input value={`${user?.first_name} ${user?.last_name}`} disabled className="font-inter" /></div>
              <div><Label className="font-inter">Email</Label><Input value={user?.email} disabled className="font-inter" /></div>
              <div><Label className="font-inter">Mobile Number</Label><Input value={user?.contact_number} disabled className="font-inter" /></div>
              <div><Label className="font-inter">Address</Label><Input value={user?.address} disabled className="font-inter" /></div>
            </CardContent>
          </Card>

          {/* PDC/DDC info banner */}
          {!hasTdcCompleted && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 border border-blue-200">
              <AlertCircle className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-blue-800 font-inter text-sm">PDC/DDC Enrollment Requirements</p>
                <p className="text-sm text-blue-700 mt-0.5 font-inter">
                  You can enroll in PDC/DDC courses even if you completed TDC elsewhere. Just ensure you upload your valid TDC Certificate and Student Permit.
                </p>
              </div>
            </div>
          )}

          {/* Course Selection */}
          <Card>
            <CardHeader><CardTitle className="text-primary font-inter">Select Your Course</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {courses.map(c => {
                  return (
                    <button
                      key={c.course_id}
                      type="button"
                      onClick={() => updateField('course_id', c.course_id)}
                      className={`relative p-4 rounded-lg border-2 text-left transition-all ${
                        form.course_id === c.course_id
                          ? 'border-primary bg-primary/5 shadow-sm'
                          : 'border-border hover:border-primary/30'
                      }`}
                    >
                      <Badge variant="outline" className="mb-2 font-inter">{c.course_type} - {c.license_code}</Badge>
                      <p className="text-xs text-muted-foreground mb-1 font-inter">{c.duration_hours} hours of training</p>
                      <p className="text-lg font-bold text-primary font-inter">₱{Number(c.fee).toLocaleString()}</p>
                      <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2 font-inter">{c.description}</p>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Selected Course Details */}
          {selectedCourse && (
            <Card>
              <CardHeader><CardTitle className="text-primary font-inter">Selected Course Details</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="font-inter">Course Type</Label>
                  <Input value={selectedCourse.course_type} disabled readOnly className="font-inter bg-muted" />
                </div>
                <div>
                  <Label className="font-inter">License Code</Label>
                  <Input value={selectedCourse.license_code || 'N/A'} disabled readOnly className="font-inter bg-muted" />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Documents */}
          <Card>
            <CardHeader><CardTitle className="text-primary font-inter">Required Documents</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { key: 'medical', label: 'Medical Certificate' },
                { key: 'id', label: 'Valid ID' },
                { key: 'psa', label: 'PSA Birth Certificate' },
                ...(isPdcSelected ? [
                  { key: 'tdc_certificate', label: 'TDC Certificate (Required for PDC/DDC)' },
                  { key: 'student_permit', label: 'Student Permit (Required for PDC/DDC)' },
                ] : [])
              ].map(doc => (
                <div key={doc.key} className="text-center">
                  <Label className="mb-2 block font-inter">{doc.label}</Label>
                  <label className={`flex flex-col items-center justify-center h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                    files[doc.key] ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
                  }`}>
                    {files[doc.key] ? (
                      <CheckCircle2 className="w-8 h-8 text-primary" />
                    ) : (
                      <Upload className="w-6 h-6 text-muted-foreground" />
                    )}
                    <span className="text-xs text-muted-foreground mt-2 font-inter">
                      {files[doc.key] ? files[doc.key].name : 'Click to upload'}
                    </span>
                    <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={e => e.target.files[0] && handleFileUpload(doc.key, e.target.files[0])} />
                  </label>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Payment */}
          <Card>
            <CardHeader><CardTitle className="text-primary font-inter">Payment Method</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Select value={form.payment_method} onValueChange={v => updateField('payment_method', v)}>
                <SelectTrigger className="font-inter"><SelectValue placeholder="Select payment method" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash" className="font-inter">Cash</SelectItem>
                  <SelectItem value="GCash" className="font-inter">GCash</SelectItem>
                </SelectContent>
              </Select>

              {/* GCash receipt upload — only shown when GCash is selected */}
              {form.payment_method === 'GCash' && (
                <div>
                  <Label className="mb-2 block font-inter text-sm font-semibold">
                    Upload GCash Receipt <span className="text-red-500">*</span>
                  </Label>
                  <label className={`flex flex-col items-center justify-center h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                    files.receipt ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
                  }`}>
                    {files.receipt ? (
                      <CheckCircle2 className="w-8 h-8 text-primary" />
                    ) : (
                      <Upload className="w-6 h-6 text-muted-foreground" />
                    )}
                    <span className="text-xs text-muted-foreground mt-2 font-inter">
                      {files.receipt ? files.receipt.name : 'Click to upload GCash receipt'}
                    </span>
                    <input
                      type="file"
                      className="hidden"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={e => e.target.files[0] && handleFileUpload('receipt', e.target.files[0])}
                    />
                  </label>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex items-center gap-3 p-4 rounded-lg bg-accent/10 border border-accent/20">
            <AlertCircle className="w-5 h-5 text-accent shrink-0" />
            <p className="text-sm text-muted-foreground font-inter">
              Your enrollment will be reviewed by an administrator. You will be notified once it is approved.
            </p>
          </div>

          <Button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            size="lg"
            className="w-full bg-primary text-primary-foreground text-base font-semibold font-inter"
            id="submit-enrollment-btn"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Submitting...</> : 'Submit Enrollment Application'}
          </Button>
        </div>
      </div>
    </div>
  );
}