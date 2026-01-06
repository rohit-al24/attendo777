import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import MobileHeader from "@/components/MobileHeader";
import StudentTabBar from "@/components/StudentTabBar";
import { ArrowUp, ArrowDown } from "lucide-react";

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
          <div className="flex flex-wrap gap-4 items-end mb-2">
          <div className="flex-1 min-w-[160px]">
          <label className="block text-muted-foreground text-sm mb-1">Full Name</label>
          <Input value={student.full_name} readOnly className="h-9 text-base" />
          </div>
          <div className="flex-1 min-w-[140px]">
          <label className="block text-muted-foreground text-sm mb-1">Roll Number</label>
          <Input value={student.roll_number} readOnly className="h-9 text-base" />
          </div>
          <div className="flex-1 min-w-[160px]">
          <label className="block text-muted-foreground text-sm mb-1">Department Number</label>
          <Input value={(student as any).dep_number ?? ""} readOnly className="h-9 text-base" />
          </div>
          <div className="flex-shrink-0">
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
          {/* App Creators Section */}
          <div className="mt-8">
          <h3 className="text-lg font-bold mb-3 text-center">App Creators</h3>
          {/* Faculty/Staff Section */}
          <div className="grid grid-cols-3 gap-4 mb-4 max-w-2xl mx-auto">
        {/* Staff Cards - highlighted, larger images */}
        <a
          href="https://www.linkedin.com/in/dinesh-sundaresan-45ab51158/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center bg-violet-50 rounded-xl shadow px-2 py-3 border border-violet-100 min-w-0 hover:shadow-lg transition"
        >
          <img src="https://media.licdn.com/dms/image/v2/D4D03AQFhsiIpms26pQ/profile-displayphoto-scale_200_200/B4DZgXHrUBHsAY-/0/1752734551220?e=1766016000&v=beta&t=mCHEyMiGruECxjXQXNw9dMfI5iAsFwdmG-jiaaIFTI0" alt="Dr. Dinesh Sir" className="w-24 h-24 rounded-full object-cover border-2 border-white shadow mb-1" />
          <span className="font-semibold text-xs text-center w-full break-words">{`Dr. Dinesh Sir`}</span>
          <span className="bg-purple-100 text-purple-700 text-[10px] px-1.5 py-0.5 rounded font-medium mt-1">Lead</span>
          <span className="text-[10px] text-muted-foreground mt-1">NBA HEAD</span>
        </a>
        <a
          href="https://www.linkedin.com/in/rajaguru-kadasari-b20326148/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center bg-violet-50 rounded-xl shadow px-2 py-3 border border-violet-100 min-w-0 hover:shadow-lg transition"
        >
          <img src="https://media.licdn.com/dms/image/v2/C5603AQFmcHLPyzvbVw/profile-displayphoto-shrink_200_200/profile-displayphoto-shrink_200_200/0/1517577460719?e=1766016000&v=beta&t=0y-PV9aliZFOIGj6K8r2HgkTtyeIBtU1xPTD6kLdL0s" alt="Dr. Rajaguru Sir" className="w-24 h-24 rounded-full object-cover border-2 border-white shadow mb-1" />
          <span className="font-semibold text-xs text-center w-full break-words">{`Mr. Rajaguru, M.Tech.,(Ph.D)`}</span>
          <span className="bg-green-100 text-green-700 text-[10px] px-1.5 py-0.5 rounded font-medium mt-1">Mentor</span>
          <span className="text-[10px] text-muted-foreground mt-1">IQAC HEAD</span>
        </a>
        <a
          href="https://www.linkedin.com/in/mahalakshmi-b-ba63401aa"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center bg-violet-50 rounded-xl shadow px-2 py-3 border border-violet-100 min-w-0 hover:shadow-lg transition"
        >
          <img src="https://media.canva.com/v2/image-resize/format:JPG/height:288/quality:92/uri:ifs%3A%2F%2FM%2Fad4e2448-81c2-42e6-a098-89d089329d40/watermark:F/width:228?csig=AAAAAAAAAAAAAAAAAAAAALzi5kwp03Jey0PddWr4pm4Q6BtfmrxBg76Xclwk7q_t&exp=1764325467&osig=AAAAAAAAAAAAAAAAAAAAACESoB-KTGwTMrHpLQ-w5okZI3s5SsbippUH2DY20RF_&signer=media-rpc&x-canva-quality=thumbnail_large" alt="Mrs. Mahalakshmi Mam" className="w-24 h-24 rounded-full object-cover border-2 border-white shadow mb-1" />
          <span className="font-semibold text-xs text-center w-full break-words">{`Mrs. B. Mahalakshmi`}</span>
          <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded font-medium mt-1">Coordinator</span>
          <span className="text-[10px] text-muted-foreground mt-1">HOD Maths</span>
        </a>
          </div>
          {/* Student/Contributor Section */}
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto">
          {[
        {
          name: "Rohit SK",
          img: "https://github.com/attendokrct3o/PHOTOS/blob/main/WhatsApp%20Image%202025-11-28%20at%2011.12.09_ffd056f0.jpg?raw=true",
          dept: "B.E-CSE(AIML)",
          role: "Contributor",
          link: "https://www.linkedin.com/in/rohit-sk-8302b4315/"
        },
        {
          name: "Amudeshwar H",
          img: "https://media.licdn.com/dms/image/v2/D5603AQHn4NOIdwuKeQ/profile-displayphoto-shrink_200_200/B56ZOhbesTGcAc-/0/1733580157124?e=1766016000&v=beta&t=vLECdEWDFLUsnUykwyNdNCY-Z0l5FlrzwDRbPMWGnXY",
          dept: "B.Tech-IT",
          role: "Contributor",
          link: "https://www.linkedin.com/in/amudeshwar-h-aa1343289/"
        },
        {
          name: "Harish K",
          img: "https://media.licdn.com/dms/image/v2/D4D03AQEtmxD5dOhFUg/profile-displayphoto-scale_200_200/B4DZjSbAojH4Ac-/0/1755876955568?e=1766016000&v=beta&t=XXcPzwQ6n6kq9DSfuylGg8QodcdlFURgJ_XYQ93Kkj0",
          dept: "B.Tech-IT",
          role: "Contributor",
          link: "https://www.linkedin.com/in/harish-kannan-a63527340/"
        },
        {
          name: "Naveen Raj A",
          img: "https://randomuser.me/api/portraits/men/44.jpg",
          dept: "B.Tech-IT",
          role: "Contributor",
          link: "https://www.linkedin.com/in/naveen-raj-a-profile"
        },
        {
          name: "Judson Asaph R",
          img: "https://randomuser.me/api/portraits/men/45.jpg",
          dept: "B.E-CSE(AIML)",
          role: "Contributor",
          link: "https://www.linkedin.com/in/judson-asaph-r-profile"
        },
        {
          name: "Sharukk Hasthik ",
          img: "https://randomuser.me/api/portraits/men/46.jpg",
          dept: "B.E-CSE(AIML)",
          role: "Contributor",
          link: "https://www.linkedin.com/in/sharukk-hasthik-profile"
        },
          ].map((student, idx) => (
        <a
          key={idx}
          href={student.link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center bg-white rounded-xl shadow px-2 py-3 border border-slate-100 min-w-0 hover:shadow-lg transition"
        >
          <img src={student.img} alt={student.name} className="w-20 h-20 rounded-full object-cover border-2 border-white shadow mb-1" />
          <span className="font-semibold text-xs truncate">{student.name}</span>
          <span className="bg-yellow-100 text-yellow-700 text-[10px] px-1.5 py-0.5 rounded font-medium mt-1">{student.role}</span>
          <span className="text-[10px] text-muted-foreground mt-1">{student.dept}</span>
        </a>
          ))}
          </div>
          </div>
          {/* Widget Customization */}
          <div className="mt-6">
            <h3 className="text-lg font-bold mb-3">Customize Dashboard Widgets</h3>
            <div className="space-y-2">
              {widgetConfig && widgetConfig.map((w, idx) => (
                <div key={w.id} className="flex items-center justify-between bg-white border rounded-lg px-3 py-2 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-8 text-sm text-muted-foreground">{idx+1}</div>
                    <div className="font-medium">{ALL_WIDGETS.find(a => a.id === w.id)?.label || w.id}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-1 rounded hover:bg-slate-100" title="Move up" onClick={() => {
                      if (idx === 0) return;
                      const copy = [...widgetConfig];
                      [copy[idx-1], copy[idx]] = [copy[idx], copy[idx-1]];
                      setWidgetConfig(copy);
                    }}><ArrowUp className="w-4 h-4" /></button>
                    <button className="p-1 rounded hover:bg-slate-100" title="Move down" onClick={() => {
                      if (idx === widgetConfig.length-1) return;
                      const copy = [...widgetConfig];
                      [copy[idx+1], copy[idx]] = [copy[idx], copy[idx+1]];
                      setWidgetConfig(copy);
                    }}><ArrowDown className="w-4 h-4" /></button>
                    <label className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={w.enabled} onChange={() => {
                        const copy = widgetConfig.map(x => x.id === w.id ? { ...x, enabled: !x.enabled } : x);
                        setWidgetConfig(copy);
                      }} />
                      <span className="text-xs">Enabled</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 justify-end mt-3">
              <Button size="sm" onClick={async () => {
                if (!student || !widgetConfig) return;
                const key = `widgetConfig_${student.id}`;
                try {
                  localStorage.setItem(key, JSON.stringify(widgetConfig));
                } catch {}
                // update sessionStorage
                try {
                  const updated = { ...student, widget_config: widgetConfig };
                  sessionStorage.setItem('student', JSON.stringify(updated));
                  setStudent(updated);
                } catch {}
                // persist to Supabase if possible
                try {
                  if (student.id) {
                    await (supabase as any).from('students').update({ widget_config: widgetConfig }).eq('id', student.id);
                  }
                } catch (e) {}
                alert('Widget preferences saved');
              }}>Save</Button>
            </div>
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
