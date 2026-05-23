import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { apiClient } from '@/api/apiClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  User, Mail, Phone, MapPin, Calendar, Briefcase,
  Edit3, Save, X, Loader2, Lock, Eye, EyeOff, CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function Profile() {
  const { user, login } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    middle_name: user?.middle_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    contact_number: user?.contact_number || '',
    address: user?.address || '',
  });

  const [pwForm, setPwForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  if (!user) return null;

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSave = async () => {
    // Validation
    if (!form.first_name.trim() || !form.last_name.trim()) {
      toast.error('First name and last name are required.');
      return;
    }
    if (!form.email.trim()) {
      toast.error('Email is required.');
      return;
    }
    if (!validateEmail(form.email)) {
      toast.error('Please enter a valid email address.');
      return;
    }

    setIsSaving(true);
    try {
      const result = await apiClient.student.updateProfile({
        student_id: user.student_id,
        ...form,
      });

      // Update local storage with new user data
      if (result.user) {
        localStorage.setItem('user', JSON.stringify(result.user));
        // Force a page reload to refresh auth context
        window.location.reload();
      }

      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      toast.error(error.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!pwForm.current_password || !pwForm.new_password) {
      toast.error('Please fill in all password fields.');
      return;
    }
    if (pwForm.new_password.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (pwForm.new_password !== pwForm.confirm_password) {
      toast.error('New passwords do not match.');
      return;
    }

    setPwLoading(true);
    try {
      await apiClient.student.updatePassword({
        student_id: user.student_id,
        current_password: pwForm.current_password,
        new_password: pwForm.new_password,
      });
      toast.success('Password updated successfully!');
      setShowPasswordSection(false);
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (error) {
      toast.error(error.message || 'Failed to update password.');
    } finally {
      setPwLoading(false);
    }
  };

  const cancelEdit = () => {
    setForm({
      first_name: user?.first_name || '',
      middle_name: user?.middle_name || '',
      last_name: user?.last_name || '',
      email: user?.email || '',
      contact_number: user?.contact_number || '',
      address: user?.address || '',
    });
    setIsEditing(false);
  };

  const profileItems = [
    { icon: User, label: 'First Name', field: 'first_name', required: true },
    { icon: User, label: 'Middle Name', field: 'middle_name', required: false },
    { icon: User, label: 'Last Name', field: 'last_name', required: true },
    { icon: Mail, label: 'Email Address', field: 'email', type: 'email', required: true },
    { icon: Phone, label: 'Contact Number', field: 'contact_number', required: false },
    { icon: MapPin, label: 'Address', field: 'address', required: false },
  ];

  const readOnlyItems = [
    { icon: Calendar, label: 'Date of Birth', value: user.date_of_birth || '—' },
    { icon: Briefcase, label: 'Civil Status', value: user.marital_status || '—' },
    { icon: User, label: 'Sex', value: user.sex || '—' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-primary to-primary/85 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4 ring-4 ring-white/20">
            <User className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary-foreground">
            {user.first_name} {user.last_name}
          </h1>
          <p className="text-primary-foreground/70 font-inter mt-1">Student Account</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        {/* Editable Profile Card */}
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border bg-muted/30">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-inter">Profile Information</CardTitle>
              {!isEditing ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  className="gap-1.5 font-inter"
                  id="edit-profile-btn"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Profile
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={cancelEdit}
                    className="gap-1.5 font-inter"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-primary text-primary-foreground gap-1.5 font-inter"
                    id="save-profile-btn"
                  >
                    {isSaving ? (
                      <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...</>
                    ) : (
                      <><Save className="w-3.5 h-3.5" /> Save Changes</>
                    )}
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-5">
            {profileItems.map((item, i) => (
              <motion.div
                key={item.field}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider font-inter mb-1.5 block">
                    {item.label} {item.required && isEditing && <span className="text-red-500">*</span>}
                  </Label>
                  {isEditing ? (
                    <Input
                      type={item.type || 'text'}
                      value={form[item.field]}
                      onChange={(e) => handleChange(item.field, e.target.value)}
                      className="font-inter"
                      placeholder={`Enter ${item.label.toLowerCase()}`}
                    />
                  ) : (
                    <p className="text-base font-medium text-foreground font-inter">{form[item.field] || '—'}</p>
                  )}
                </div>
              </motion.div>
            ))}

            {/* Read-only fields */}
            <div className="pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-4 font-inter font-semibold">Additional Information</p>
              {readOnlyItems.map((item, i) => (
                <div key={i} className="flex items-start gap-4 mb-4">
                  <div className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground uppercase tracking-wider font-inter">{item.label}</Label>
                    <p className="text-base font-medium text-foreground font-inter">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Password Change Card */}
        <Card>
          <CardHeader className="border-b border-border bg-muted/30">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-inter flex items-center gap-2">
                <Lock className="w-5 h-5 text-primary" /> Security
              </CardTitle>
              {!showPasswordSection && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPasswordSection(true)}
                  className="gap-1.5 font-inter"
                  id="change-password-btn"
                >
                  <Lock className="w-3.5 h-3.5" /> Change Password
                </Button>
              )}
            </div>
          </CardHeader>
          {showPasswordSection ? (
            <CardContent className="pt-6 space-y-4">
              <div>
                <Label className="font-inter text-sm mb-1.5 block">Current Password</Label>
                <div className="relative">
                  <Input
                    type={showCurrentPw ? 'text' : 'password'}
                    value={pwForm.current_password}
                    onChange={(e) => setPwForm(p => ({ ...p, current_password: e.target.value }))}
                    className="font-inter pr-10"
                    placeholder="Enter current password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw(!showCurrentPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <Label className="font-inter text-sm mb-1.5 block">New Password</Label>
                <div className="relative">
                  <Input
                    type={showNewPw ? 'text' : 'password'}
                    value={pwForm.new_password}
                    onChange={(e) => setPwForm(p => ({ ...p, new_password: e.target.value }))}
                    className="font-inter pr-10"
                    placeholder="Enter new password (min 6 chars)"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw(!showNewPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <Label className="font-inter text-sm mb-1.5 block">Confirm New Password</Label>
                <Input
                  type="password"
                  value={pwForm.confirm_password}
                  onChange={(e) => setPwForm(p => ({ ...p, confirm_password: e.target.value }))}
                  className="font-inter"
                  placeholder="Re-enter new password"
                />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowPasswordSection(false);
                    setPwForm({ current_password: '', new_password: '', confirm_password: '' });
                  }}
                  className="font-inter"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handlePasswordChange}
                  disabled={pwLoading}
                  className="bg-primary text-primary-foreground gap-1.5 font-inter"
                >
                  {pwLoading ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Updating...</>
                  ) : (
                    <><CheckCircle2 className="w-3.5 h-3.5" /> Update Password</>
                  )}
                </Button>
              </div>
            </CardContent>
          ) : (
            <CardContent className="py-6">
              <p className="text-sm text-muted-foreground font-inter">
                Keep your account secure by using a strong, unique password.
              </p>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
