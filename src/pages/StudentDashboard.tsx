import { supabase } from "@/integrations/supabase/client";
import StudentWidgets from "@/components/StudentWidgets";
// F1 car style name animation with lightning effect
const F1NameLightning = ({ name }: { name?: string }) => {
  const [animating, setAnimating] = useState(true);
  const [style, setStyle] = useState<React.CSSProperties>({ transform: 'translateX(100vw)', filter: 'brightness(2) drop-shadow(0 0 8px #fff)' });
  useEffect(() => {
    let start = Date.now();
    let raf: number;
    const duration = 3000;
    const animate = () => {
      const elapsed = Date.now() - start;
      if (elapsed < duration) {
        // F1 car: fast to slow slide-in
        const progress = elapsed / duration;
        const ease = 1 - Math.pow(1 - progress, 2);
        const x = 100 - 100 * ease; // from 100vw to 0
        const glow = 2 - ease; // glow fades out
        setStyle({
          transform: `translateX(${x}vw)`,
          transition: 'transform 0.05s linear',
          filter: `brightness(${glow}) drop-shadow(0 0 ${8 * glow}px #fff)`,
        });
        raf = window.requestAnimationFrame(animate);
      } else {
        setStyle({
          transform: 'translateX(0)',
          transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
          filter: 'brightness(1.2) drop-shadow(0 0 12px #00f8) drop-shadow(0 0 24px #fff)',
        });
        setAnimating(false);
      }
    };
    animate();
    return () => { if (raf) window.cancelAnimationFrame(raf); };
  }, []);
  return (
    <h2
      className="text-2xl sm:text-3xl font-bold tracking-tight relative"
      style={style}
    >
      {name}
      {animating && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-2 bg-gradient-to-r from-yellow-400 via-white to-blue-400 animate-pulse" style={{ zIndex: 1, filter: 'blur(2px)' }} />
      )}
    </h2>
  );
};
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LogOut, User, Megaphone, Vote, FileBarChart, MessageSquare, IdCard, Bell, Mic, Sparkles, Music, Briefcase, BookOpen, ClipboardList, Award, Users, ShieldCheck, Crosshair } from "lucide-react";

// Kabali Voice Assistant Bar (persistent, expandable)
const kabaliLogo = (
  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-black via-gray-800 to-slate-700 shadow-lg border-2 border-white">
    <Music className="w-6 h-6 text-yellow-400" />
  </span>
);

const KabaliBar = () => {
  const [expanded, setExpanded] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [replyLines, setReplyLines] = useState<string[]>([]);
  const [showLines, setShowLines] = useState(0);
  const [loading, setLoading] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Setup Web Speech API
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.lang = 'en-US';
    recognitionRef.current.interimResults = false;
    recognitionRef.current.maxAlternatives = 1;
    recognitionRef.current.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      setListening(false);
      handleSend(text);
    };
    recognitionRef.current.onerror = () => {
      setListening(false);
    };
    // eslint-disable-next-line
  }, []);

  // Stop speech synthesis if speaking
  const stopSpeaking = () => {
    if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
  };

  const startListening = () => {
    stopSpeaking();
    setTranscript("");
    setReplyLines([]);
    setShowLines(0);
    setListening(true);
    recognitionRef.current?.start();
  };

  const stopListening = () => {
    setListening(false);
    recognitionRef.current?.stop();
    stopSpeaking();
  };

  async function handleSend(text: string) {
    setLoading(true);
    setReplyLines([]);
    setShowLines(0);
    try {
      const res = await fetch("http://localhost:4001/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text })
      });
      const data = await res.json();
      const replyText = data.reply || "(No response)";
      // Split reply into lines (simulate lyrics)
      const lines = replyText.split(/(?<=[.!?])\s+|\n+/g).filter(Boolean);
      setReplyLines(lines);
      setShowLines(0);
      // Animate lines one by one
      let idx = 0;
      function showNextLine() {
        setShowLines(i => i + 1);
        idx++;
        if (idx < lines.length) {
          setTimeout(showNextLine, 1200);
        } else {
          // Speak the reply after all lines are shown
          if ('speechSynthesis' in window) {
            const utter = new window.SpeechSynthesisUtterance(replyText);
            utter.lang = 'en-US';
            window.speechSynthesis.speak(utter);
          }
        }
      }
      setTimeout(showNextLine, 800);
    } catch (err) {
      setReplyLines(["Sorry, I couldn't reach the AI server."]);
      setShowLines(1);
    }
    setLoading(false);
  }

  // Collapse bar and reset state
  const collapse = () => {
    setExpanded(false);
    setListening(false);
    setTranscript("");
    setReplyLines([]);
    setShowLines(0);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-24 left-5 z-50 flex items-end">
      <div
        className={`transition-all duration-300 flex items-center shadow-2xl ${expanded ? 'w-[380px] sm:w-[480px] h-20 bg-black/90 rounded-2xl px-4' : 'w-16 h-16 bg-black rounded-full px-0'} border-2 border-white`}
        style={{ boxShadow: '0 4px 24px 0 rgba(0,0,64,0.10)' }}
      >
        <button
          className={`flex items-center gap-2 focus:outline-none ${expanded ? 'mr-4' : ''}`}
          onClick={() => expanded ? collapse() : setExpanded(true)}
          aria-label={expanded ? 'Close Kabali' : 'Open Kabali'}
        >
          {kabaliLogo}
          {expanded && <span className="font-semibold text-yellow-400 text-lg">Kabali</span>}
        </button>
        {expanded && (
          <>
            <div className="flex-1 flex flex-col justify-center min-w-0">
              <div className="text-xs text-slate-300 mb-1 truncate">{listening ? 'Listening…' : transcript ? 'You: ' + transcript : 'Tap mic and speak'}</div>
              <div className="flex flex-col items-start min-h-[32px]">
                {replyLines.slice(0, showLines).map((line, i) => (
                  <div key={i} className="text-yellow-200 font-semibold text-base animate-fade-in mb-1" style={{animationDelay: `${i * 0.2}s`}}>{line}</div>
                ))}
                {loading && <div className="text-yellow-400 italic">Thinking…</div>}
              </div>
            </div>
            <button
              className={`ml-4 p-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg flex items-center justify-center transition-all ${listening ? 'animate-pulse' : ''}`}
              style={{ fontSize: 28 }}
              onClick={() => {
                if (listening || (typeof window !== 'undefined' && window.speechSynthesis?.speaking)) {
                  stopListening();
                } else {
                  startListening();
                }
              }}
              disabled={loading}
              aria-label={listening ? 'Stop listening' : 'Start listening'}
            >
              <Mic className="w-8 h-8" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
import { useNavigate, useLocation } from "react-router-dom";
import React, { useEffect, useState, useRef } from "react";
import MobileHeader from "@/components/MobileHeader";
import StudentTabBar from "@/components/StudentTabBar";
import { Dialog } from "@/components/ui/dialog";
import { X } from "lucide-react";
// Coin spinning animation for profile photo
const ProfilePhotoSpin = ({ profileUrl, fullName }: { profileUrl?: string; fullName?: string }) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [spinning, setSpinning] = useState(true);
  const [spinStyle, setSpinStyle] = useState<React.CSSProperties>({});

    useEffect(() => {
      let start = Date.now();
      let raf: number;
      const duration = 3000; // 3 seconds
      const animate = () => {
        const elapsed = Date.now() - start;
        if (elapsed < duration) {
          // Fast to slow: ease out
          const progress = elapsed / duration;
          const ease = 1 - Math.pow(1 - progress, 2);
          const deg = 1080 * (1 - ease) + 360 * ease; // 3 spins to 1 spin
          setSpinStyle({ transform: `rotateY(${deg}deg)`, transition: 'transform 0.05s linear' });
          raf = window.requestAnimationFrame(animate);
        } else {
          setSpinStyle({ transform: 'rotateY(0deg)', transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)' });
          setSpinning(false);
        }
      };
      animate();
      return () => { if (raf) window.cancelAnimationFrame(raf); };
    }, []);

    // If Supabase Storage, ensure public access or signed URL
    const getImageSrc = () => {
      if (!profileUrl) return '';
      // If already a public URL, use as is
      if (profileUrl.startsWith('http')) return profileUrl;
      // If it's a Supabase Storage path, you may need to generate a public/signed URL here
      // For now, fallback to direct usage
      return profileUrl;
    };
    const src = getImageSrc();
    const [imgError, setImgError] = useState(false);
    return (
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-primary to-purple-500 shadow-lg flex items-center justify-center ring-2 ring-primary/20 overflow-hidden border-2 border-white" style={spinStyle}>
        {src && !imgError ? (
          <img
            ref={imgRef}
            src={src}
            alt="profile"
            className="w-full h-full object-cover"
            onError={e => {
              setImgError(true);
              e.currentTarget.onerror = null;
              e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName || 'Student')}`;
            }}
            style={{ aspectRatio: '1/1', background: 'white', backfaceVisibility: 'hidden' }}
          />
        ) : imgError ? (
          <div className="flex flex-col items-center justify-center w-full h-full bg-red-100">
            <User className="w-8 h-8 text-red-400" />
            <span className="text-xs text-red-400">Image failed to load</span>
            <span className="text-[10px] text-red-400 break-all">{src}</span>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center w-full h-full bg-slate-100">
            <User className="w-8 h-8 text-slate-400" />
            <span className="text-xs text-slate-400">No Photo</span>
          </div>
        )}
      </div>
    );
  };

const StudentDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [student, setStudent] = useState<any>(() => {
    try {
      const str = sessionStorage.getItem("student");
      return str ? JSON.parse(str) : null;
    } catch {
      return null;
    }
  });
  const [showAnnouncement, setShowAnnouncement] = useState(false);
  const [announcement, setAnnouncement] = useState<any>(null);
  const [classMap, setClassMap] = useState<{ [id: string]: string }>({});

  useEffect(() => {
    // Always refresh student from Supabase on mount (by id in sessionStorage)
    const fetchStudent = async () => {
      try {
        // If navigation brought a student, persist it
        const navStudent: any = (location.state as any)?.student;
        if (navStudent) {
          try { sessionStorage.setItem('student', JSON.stringify(navStudent)); } catch {}
          setStudent(navStudent);
          return;
        }
        const str = sessionStorage.getItem("student");
        const localStudent = str ? JSON.parse(str) : null;
        if (localStudent?.id) {
          const { data, error } = await supabase.from('students').select('*').eq('id', localStudent.id).single();
          if (data) {
            setStudent(data);
            sessionStorage.setItem('student', JSON.stringify(data));
          } else {
            setStudent(localStudent); // fallback
          }
        } else {
          setStudent(localStudent);
        }
      } catch {
        setStudent(null);
      }
    };
    fetchStudent();
  }, [location.state]);
  const [classInfo, setClassInfo] = useState<any>(null);
  const [widgetConfig, setWidgetConfig] = useState<any>(null);
  const [attendancePercentage, setAttendancePercentage] = useState<number | null>(null);
  const [timetableOpen, setTimetableOpen] = useState(false);
  const [timetable, setTimetable] = useState<any[]>([]);
  const [loadingTimetable, setLoadingTimetable] = useState(false);

  // No auth gating for students; rely on in-app login and sessionStorage

  useEffect(() => {
    if (!student) {
      navigate('/student-login');
      return;
    }
    // Load widget configuration from student profile or localStorage
    try {
      const fromStudent = (student as any)?.widget_config;
      if (fromStudent) {
        setWidgetConfig(typeof fromStudent === 'string' ? JSON.parse(fromStudent) : fromStudent);
      } else if (student?.id) {
        const key = `widgetConfig_${student.id}`;
        const raw = localStorage.getItem(key);
        if (raw) setWidgetConfig(JSON.parse(raw));
      }
    } catch {
      setWidgetConfig(null);
    }
    const fetchClass = async () => {
      const { data } = await supabase
        .from('classes')
        .select('class_name, department')
        .eq('id', student.class_id)
        .single();
      setClassInfo(data);
    };
    fetchClass();

    // Fetch overall attendance percentage for dashboard
    const fetchAttendancePct = async () => {
      try {
        const { data } = await supabase
          .from('attendance_records')
          .select('status')
          .eq('student_id', student.id);
        if (!data) {
          setAttendancePercentage(null);
          return;
        }
        const total = data.length;
        const present = data.filter((r: any) => r.status === 'present').length;
        const onduty = data.filter((r: any) => r.status === 'onduty').length;
        const effectivePresent = present + onduty;
        const pct = total ? Math.round((effectivePresent / total) * 1000) / 10 : 0;
        setAttendancePercentage(pct);
      } catch (e) {
        setAttendancePercentage(null);
      }
    };
    fetchAttendancePct();
  }, [student, navigate]);

  useEffect(() => {
    // Fetch all classes for mapping
    const fetchClasses = async () => {
      const { data } = await supabase.from("classes").select("id, class_name");
      if (data) {
        const map: { [id: string]: string } = {};
        data.forEach((c: any) => { map[c.id] = c.class_name; });
        setClassMap(map);
      }
    };
    fetchClasses();
    // Fetch announcement for popup
    const fetchAnnouncement = async () => {
      const { data } = await (supabase as any)
        .from("announcements")
        .select("*")
        .in("target", ["students", "both"])
        .eq("show_in_start", true)
        .order("created_at", { ascending: false })
        .limit(1);
      if (data && data.length > 0) {
        setAnnouncement(data[0]);
        setShowAnnouncement(true);
        // Auto-close after 5 seconds
        setTimeout(() => setShowAnnouncement(false), 5000);
      }
    };
    fetchAnnouncement();
  }, []);

  const [assistantOpen, setAssistantOpen] = useState(false);
  // ...existing code...
  // Only one return statement for the component:
  return (
    <div className="min-h-screen bg-[#f6f8fa]">
      <MobileHeader 
        title="Student Dashboard"
        right={
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-2 py-1 text-xs rounded-md w-auto border-neutral-300 text-neutral-700 hover:bg-neutral-200"
            onClick={() => { try { sessionStorage.removeItem('student'); } catch {}; navigate('/login-selection'); }}
          >
            <LogOut className="w-3.5 h-3.5 mr-1.5" />
            Logout
          </Button>
        }
      />

      {/* Profile Card */}
      <div className="w-full max-w-xl mx-auto mt-4 rounded-b-2xl bg-gradient-to-tr from-blue-800 to-cyan-500 shadow-lg px-6 py-6 flex items-center gap-4 relative">
        <div className="flex-shrink-0">
          <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-blue-800 font-bold text-xl border-4 border-blue-100 shadow-md">
            {student?.full_name ? student.full_name.split(' ').map((n: string) => n[0]).join('.').toUpperCase() : 'S'}
          </div>
        </div>
        <div className="flex-1 min-w-0 text-white">
          <div className="font-semibold text-lg truncate">{student?.full_name || 'Student Name'}</div>
          <div className="text-xs opacity-90 mt-0.5">{student?.roll_number || student?.id || 'ID'}</div>
          <div className="text-xs opacity-80">{classInfo?.class_name || 'Class'}</div>
        </div>
        <button className="absolute top-3 right-4 text-white/80 hover:text-white" onClick={() => navigate('/student/profile')} title="Profile">
          <User className="w-5 h-5" />
        </button>
      </div>

        {/* Day + Attendance header */}
        <div className="container mx-auto px-4 pt-4 max-w-xl">
          <div className="rounded-xl bg-white/60 backdrop-blur-md p-4 flex items-center justify-between shadow-md">
            <div>
              <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-800">{new Date().toLocaleDateString(undefined, { weekday: 'long' })}</div>
              <div className="text-sm text-slate-600 mt-1">{new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-500">Attendance</div>
              <div className="text-3xl font-bold text-emerald-600">{attendancePercentage !== null ? `${attendancePercentage}%` : '—'}</div>
              <div className="mt-2">
                <Button size="sm" variant="outline" onClick={async () => {
                  const day = new Date().toLocaleDateString(undefined, { weekday: 'long' });
                  setTimetableOpen(true);
                  setLoadingTimetable(true);
                  try {
                    // fetch timetable for the class
                    const { data: ttData } = await supabase.from('timetable').select('*').eq('class_id', student.class_id).order('period_number', { ascending: true });
                    const todays = (ttData || []).filter((r: any) => r.day_of_week === day);
                    // resolve faculty names
                    const facultyIds = Array.from(new Set(todays.map((t: any) => t.faculty_id).filter(Boolean)));
                    let facultyMap: Record<string, string> = {};
                    if (facultyIds.length > 0) {
                      const { data: fac } = await supabase.from('faculty').select('id, full_name').in('id', facultyIds);
                      if (fac) fac.forEach((f: any) => { facultyMap[f.id] = f.full_name; });
                    }
                    const mapped = todays.map((t: any) => ({ ...t, faculty_name: facultyMap[t.faculty_id] || '' }));
                    setTimetable(mapped);
                  } catch (e) {
                    setTimetable([]);
                  }
                  setLoadingTimetable(false);
                }}>View Timetable</Button>
              </div>
            </div>
          </div>
        </div>

        {/* Student Widgets */}
        <div className="container mx-auto px-4 pt-4 max-w-xl">
          <StudentWidgets config={widgetConfig} />
        </div>

        {/* Announcement Card (if any) - moved up below header */}
        {announcement && (
          <div className="container mx-auto px-4 max-w-xl mt-4">
            <div className="rounded-xl bg-gradient-to-tr from-white via-blue-50 to-cyan-50 border border-blue-200 shadow p-4">
              <div className="flex items-center gap-2 mb-1">
                <Megaphone className="w-5 h-5 text-blue-700" />
                <span className="font-semibold text-blue-800 text-base">Announcement</span>
              </div>
              <div className="font-bold text-neutral-800 mb-1">{announcement.title || 'Success'}</div>
              <div className="text-neutral-700 text-sm mb-1">{announcement.message}</div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-blue-700 font-medium">{announcement.classes && announcement.classes.length > 0 ? announcement.classes.map((id: string) => classMap[id] || id).join(', ') : classInfo?.class_name || ''}</span>
                {announcement.image_url && (
                  <img src={announcement.image_url} alt="Announcement" className="max-h-12 rounded border border-blue-100 ml-2" />
                )}
              </div>
            </div>
          </div>
        )}

      {/* Main Actions Grid (updated compact responsive styles) */}
      <main className="container mx-auto px-3 py-4 space-y-4 pb-28 max-w-xl">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
          {/* Attendance */}
          <Button
            className="flex flex-col items-center justify-center gap-1 h-24 w-full rounded-xl bg-white border border-blue-100 shadow-sm hover:shadow-md transition-transform transform-gpu hover:-translate-y-0.5 px-2 py-2 group"
            onClick={() => navigate('/student/attendance', { state: { student } })}
          >
            <span className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-blue-50 to-white border border-blue-200 shadow-sm">
              <IdCard className="w-6 h-6 text-blue-700" />
            </span>
            <span className="mt-1 text-sm font-medium text-blue-900">Attendance</span>
          </Button>
          {/* Announcements */}
          <Button
            className="flex flex-col items-center justify-center gap-1 h-24 w-full rounded-xl bg-white border border-cyan-100 shadow-sm hover:shadow-md transition-transform transform-gpu hover:-translate-y-0.5 px-2 py-2 group"
            onClick={() => navigate('/student/announcements')}
          >
            <span className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-cyan-50 to-white border border-cyan-200 shadow-sm">
              <Megaphone className="w-6 h-6 text-cyan-700" />
            </span>
            <span className="mt-1 text-sm font-medium text-cyan-900">Announcements</span>
          </Button>
          {/* Feedback */}
          <Button
            className="flex flex-col items-center justify-center gap-1 h-24 w-full rounded-xl bg-white border border-pink-100 shadow-sm hover:shadow-md transition-transform transform-gpu hover:-translate-y-0.5 px-2 py-2 group"
            onClick={() => navigate('/student/feedback')}
          >
            <span className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-pink-50 to-white border border-pink-200 shadow-sm">
              <MessageSquare className="w-6 h-6 text-pink-700" />
            </span>
            <span className="mt-1 text-sm font-medium text-pink-900">Feedback</span>
          </Button>
          {/* Voting */}
          <Button
            className="flex flex-col items-center justify-center gap-1 h-24 w-full rounded-xl bg-white border border-yellow-100 shadow-sm hover:shadow-md transition-transform transform-gpu hover:-translate-y-0.5 px-2 py-2 group"
            onClick={() => navigate('/student/votings')}
          >
            <span className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-yellow-50 to-white border border-yellow-200 shadow-sm">
              <Vote className="w-6 h-6 text-yellow-700" />
            </span>
            <span className="mt-1 text-sm font-medium text-yellow-900">Voting</span>
          </Button>
          {/* Results */}
          <Button
            className="flex flex-col items-center justify-center gap-1 h-24 w-full rounded-xl bg-white border border-green-100 shadow-sm hover:shadow-md transition-transform transform-gpu hover:-translate-y-0.5 px-2 py-2 group"
            onClick={() => navigate('/student/results', { state: { student } })}
          >
            <span className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-green-50 to-white border border-green-200 shadow-sm">
              <FileBarChart className="w-6 h-6 text-green-700" />
            </span>
            <span className="mt-1 text-sm font-medium text-green-900">Results</span>
          </Button>
          {/* Profile */}
          <Button
            className="flex flex-col items-center justify-center gap-1 h-24 w-full rounded-xl bg-white border border-indigo-100 shadow-sm hover:shadow-md transition-transform transform-gpu hover:-translate-y-0.5 px-2 py-2 group"
            onClick={() => navigate('/student/profile')}
          >
            <span className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-indigo-50 to-white border border-indigo-200 shadow-sm">
              <User className="w-6 h-6 text-indigo-700" />
            </span>
            <span className="mt-1 text-sm font-medium text-indigo-900">Profile</span>
          </Button>

          {/* Credits */}
          <Button
            className="flex flex-col items-center justify-center gap-1 h-24 w-full rounded-xl bg-white border border-purple-100 shadow-sm hover:shadow-md transition-transform transform-gpu hover:-translate-y-0.5 px-2 py-2 group"
            onClick={() => navigate('/credits')}
          >
            <span className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-purple-50 to-white border border-purple-200 shadow-sm">
              <Sparkles className="w-6 h-6 text-purple-700" />
            </span>
            <span className="mt-1 text-sm font-medium text-purple-900">Credits</span>
          </Button>
        </div>
      </main>
      <div className="fixed bottom-0 left-0 w-full z-50">
        <StudentTabBar />
      </div>
      
    </div>
  );
};

export default StudentDashboard;
