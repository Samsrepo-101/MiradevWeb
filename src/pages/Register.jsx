import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    first_name: '', middle_name: '', last_name: '',
    email: '', password: '', date_of_birth: '',
    sex: 'Male', contact_number: '', address: '',
    marital_status: 'Single',
    emergency_person_name: '',
    emergency_person_contact: ''
  });

  const updateField = (field, value) => setForm(p => ({ ...p, [field]: value }));

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    console.log("Registration attempt:", form.email);

    if (!form.email || !form.password || !form.first_name || !form.last_name) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      await register(form);
      console.log("Registration successful!");
      toast.success('Account created! Please sign in.');
      navigate('/login');
    } catch (err) {
      console.error("Registration error:", err);
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 py-12">
      <Card className="w-full max-w-2xl shadow-lg border-primary/10">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Create Student Account</CardTitle>
          <p className="text-sm text-muted-foreground text-center">
            Join Miradev Driving School portal
          </p>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>First Name *</Label>
            <Input value={form.first_name} onChange={e => updateField('first_name', e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Last Name *</Label>
            <Input value={form.last_name} onChange={e => updateField('last_name', e.target.value)} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Email *</Label>
            <Input type="email" value={form.email} onChange={e => updateField('email', e.target.value)} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Password *</Label>
            <Input type="password" value={form.password} onChange={e => updateField('password', e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Date of Birth</Label>
            <Input type="date" value={form.date_of_birth} onChange={e => updateField('date_of_birth', e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Gender</Label>
            <Select value={form.sex} onValueChange={v => updateField('sex', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Female">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Contact Number</Label>
            <Input value={form.contact_number} onChange={e => updateField('contact_number', e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Marital Status</Label>
            <Select value={form.marital_status} onValueChange={v => updateField('marital_status', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Single">Single</SelectItem>
                <SelectItem value="Married">Married</SelectItem>
                <SelectItem value="Widowed">Widowed</SelectItem>
                <SelectItem value="Separated">Separated</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Complete Address</Label>
            <Input value={form.address} onChange={e => updateField('address', e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Emergency Contact Person</Label>
            <Input value={form.emergency_person_name} onChange={e => updateField('emergency_person_name', e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Emergency Contact Number</Label>
            <Input value={form.emergency_person_contact} onChange={e => updateField('emergency_person_contact', e.target.value)} />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 pt-6">
          <Button 
            type="button" 
            onClick={handleSubmit}
            className="w-full bg-primary text-primary-foreground" 
            disabled={loading}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Register Account
          </Button>
          <p className="text-sm text-center text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
