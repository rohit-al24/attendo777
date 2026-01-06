import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import MobileHeader from "@/components/MobileHeader";
import StudentTabBar from "@/components/StudentTabBar";
import { ArrowUp, ArrowDown } from "lucide-react";
import { User, UserRound } from "lucide-react";

type Student = {
  class_id?: string;
  created_at?: string;
  full_name?: string;
  id?: string;
  roll_number?: string;
  user_id?: string;
  profile_url?: string;
};

const StudentProfile: React.FC = () => {
  const [student, setStudent] = useState<Student | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const str = sessionStorage.getItem("student");
      const stu = str ? JSON.parse(str) : null;
      setStudent(stu);
      setPreviewUrl(stu?.profile_url || null);
    } catch {
      setStudent(null);
      setPreviewUrl(null);
    }
  }, []);

  // Widget customization state
  const ALL_WIDGETS: { id: string; label: string }[] = [
    { id: 'birthdays', label: "Today's Birthdays" },
    { id: 'news', label: 'Campus News' },
    { id: 'clubs', label: 'Club Activities' },
    { id: 'quote', label: 'Motivational Quote' },
    { id: 'quicklinks', label: 'Quick Links' },
    { id: 'voting', label: 'Club Voting' },
  ];
  const [widgetConfig, setWidgetConfig] = useState<{ id: string; enabled: boolean }[] | null>(null);

  useEffect(() => {
    if (!student) return;
    try {
      const fromProfile = (student as any).widget_config;
      if (fromProfile) {
        setWidgetConfig(typeof fromProfile === 'string' ? JSON.parse(fromProfile) : fromProfile);
        return;
      }
      const key = `widgetConfig_${student.id}`;
      const raw = localStorage.getItem(key);
      if (raw) {
        setWidgetConfig(JSON.parse(raw));
        return;
      }
    } catch {}
    // default: all unchecked for fresh loggers
    setWidgetConfig(ALL_WIDGETS.map(w => ({ id: w.id, enabled: false })));
  }, [student]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !student) return;
    setUploading(true);
    const fileExt = file.name.split('.').pop();
    const filePath = `avatars/${student.id}.${fileExt}`;
    const { error: uploadError } = await supabase.storage.from('student-avatars').upload(filePath, file, { upsert: true });
    if (uploadError) {
      alert('Upload failed: ' + uploadError.message);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from('student-avatars').getPublicUrl(filePath);
    const publicUrl = (data as any)?.publicUrl as string | undefined;
    if (publicUrl) {
      const { error: updateError } = await (supabase as any)
        .from('students')
        .update({ profile_url: publicUrl })
        .eq('id', student.id);
      if (!updateError) {
        setPreviewUrl(publicUrl);
        const updated = { ...student, profile_url: publicUrl };
        setStudent(updated);
        sessionStorage.setItem('student', JSON.stringify(updated));
      } else {
        alert('Failed to update profile: ' + updateError.message);
      }
    }
    setUploading(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-muted/30">
      <MobileHeader title="Profile" />
      <main className="flex-1 flex items-center justify-center p-4 pb-24">
        <Card className="w-full max-w-md p-8 shadow-large space-y-6">
          <h2 className="text-2xl font-bold mb-2">Student Profile</h2>
          {student ? (
            <div className="space-y-4">
              {/* Simple Profile Icon at the top */}
              <div className="flex justify-center mb-2">
                {((student as any).gender === 'female') ? (
                  <span className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-pink-100">
                    <UserRound className="w-10 h-10 text-pink-600" />
                  </span>
                ) : (
                  <span className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100">
                    <User className="w-10 h-10 text-blue-600" />
                  </span>
                )}
              </div>
              {/* Combined Profile Data Box */}
              <div className="rounded-xl bg-white border border-blue-100 shadow p-6 flex flex-col gap-2">
                {/* Helper to render a row with label, hyphen, value */}
                {[
                  { label: 'Name', value: student.full_name || '-', color: 'text-blue-900' },
                  { label: 'Status', value: (student as any).status || '-', color: 'text-green-700' },
                  { label: 'Admission Number', value: (student as any).admission_no || '-', color: 'text-indigo-900' },
                  { label: 'Admission Year', value: (student as any).admission_year || '-', color: 'text-cyan-900' },
                  { label: 'Roll Number', value: student.roll_number || '-', color: 'text-cyan-900' },
                  { label: 'Degree', value: (student as any).degree || '-', color: 'text-green-900' },
                  { label: 'Department', value: (student as any).department || '-', color: 'text-green-900' },
                  { label: 'Semester', value: (student as any).semester || '-', color: 'text-purple-900' },
                  { label: 'Section', value: (student as any).section || '-', color: 'text-pink-900' },
                  { label: 'Course Name', value: (student as any).course_name || '-', color: 'text-orange-900' },
                  { label: 'College', value: (student as any).college || '-', color: 'text-teal-900' },
                  { label: 'Curriculum', value: (student as any).curriculum || '-', color: 'text-yellow-900' },
                  { label: 'Mail ID', value: (student as any).mail_id || '-', color: 'text-purple-900' },
                  { label: 'Department Roll Number', value: (student as any).dep_number || '-', color: 'text-yellow-900' },
                  { label: 'Blood Group', value: (student as any).blood_group || '-', color: 'text-red-700' },
                ].map((row, idx) => (
                  <div key={idx} className="flex items-center py-1">
                    <span className="text-xs text-slate-500 flex-1 text-left">{row.label}</span>
                    <span className="text-slate-400 mx-2">-</span>
                    <span className={`font-semibold flex-1 text-right ${row.color}`}>{row.value}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  className="h-9 px-4 py-1 text-sm font-semibold"
                  onClick={() => navigate('/student-dashboard')}
                >
                  Go to Dashboard
                </Button>
              </div>
            </div>
        ) : (
        <div className="text-center text-muted-foreground">Not logged in.</div>
        )}
      </Card>
      </main>
      <StudentTabBar />
    </div>
  );
};

export default StudentProfile;
