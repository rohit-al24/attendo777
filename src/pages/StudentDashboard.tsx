import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  GraduationCap,
  Home,
  LogOut,
  Megaphone,
  Settings,
  User2,
} from "lucide-react";
import { cn } from "@/lib/utils";

type TimetableItem = {
  period_number: number;
  subject?: string | null;
  subject_name?: string | null;
};

type NavItem = {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  type: "route" | "scroll";
  target: string;
};

/*
  NOTE: Legacy dashboard/assistant code below is intentionally disabled.
  The dashboard was rebuilt into a clean sidebar + card-grid layout.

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

*/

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

  const [classInfo, setClassInfo] = useState<any>(null);
  const [attendancePercentage, setAttendancePercentage] = useState<number | null>(null);
  const [timetable, setTimetable] = useState<TimetableItem[]>([]);
  const [loadingTimetable, setLoadingTimetable] = useState(false);
  const [announcement, setAnnouncement] = useState<any>(null);
  const [activeNav, setActiveNav] = useState<string>("home");

  useEffect(() => {
    // Always refresh student from Supabase on mount (by id in sessionStorage)
    const fetchStudent = async () => {
      try {
        const navStudent: any = (location.state as any)?.student;
        if (navStudent) {
          try {
            sessionStorage.setItem("student", JSON.stringify(navStudent));
          } catch {
            // ignore
          }
          setStudent(navStudent);
          return;
        }

        const str = sessionStorage.getItem("student");
        const localStudent = str ? JSON.parse(str) : null;

        if (localStudent?.id) {
          const { data } = await supabase.from("students").select("*").eq("id", localStudent.id).single();
          if (data) {
            setStudent(data);
            try {
              sessionStorage.setItem("student", JSON.stringify(data));
            } catch {
              // ignore
            }
            return;
          }
        }

        setStudent(localStudent);
      } catch {
        setStudent(null);
      }
    };
    fetchStudent();
  }, [location.state]);

  useEffect(() => {
    if (!student) {
      navigate("/student-login");
      return;
    }

    const fetchClass = async () => {
      const { data } = await supabase
        .from("classes")
        .select("class_name, department")
        .eq("id", student.class_id)
        .single();
      setClassInfo(data);
    };

    const fetchAttendancePct = async () => {
      try {
        const { data } = await supabase
          .from("attendance_records")
          .select("status")
          .eq("student_id", student.id);

        if (!data) {
          setAttendancePercentage(null);
          return;
        }

        const total = data.length;
        const present = data.filter((r: any) => r.status === "present").length;
        const onduty = data.filter((r: any) => r.status === "onduty").length;
        const effectivePresent = present + onduty;
        const pct = total ? Math.round((effectivePresent / total) * 1000) / 10 : 0;
        setAttendancePercentage(pct);
      } catch {
        setAttendancePercentage(null);
      }
    };

    fetchClass();
    fetchAttendancePct();
  }, [student, navigate]);

  useEffect(() => {
    const fetchTodayTimetable = async () => {
      if (!student?.class_id) return;
      const today = new Date();
      const jsDay = today.getDay();
      // DB uses 1=Monday ... 6=Saturday; Sunday (0) has no schedule
      if (jsDay === 0) {
        setTimetable([]);
        return;
      }

      setLoadingTimetable(true);
      const { data } = await supabase
        .from("timetable")
        .select("period_number,subject")
        .eq("class_id", student.class_id)
        .eq("day_of_week", jsDay)
        .order("period_number", { ascending: true });
      setTimetable((data as any[]) || []);
      setLoadingTimetable(false);
    };

    fetchTodayTimetable();
  }, [student?.class_id]);

  useEffect(() => {
    // Latest announcement for students (shown in Updates card)
    const fetchAnnouncement = async () => {
      const { data } = await (supabase as any)
        .from("announcements")
        .select("*")
        .in("target", ["students", "both"])
        .order("created_at", { ascending: false })
        .limit(1);
      if (data && data.length > 0) setAnnouncement(data[0]);
    };
    fetchAnnouncement();
  }, []);

  const dateParts = useMemo(() => {
    const now = new Date();
    return {
      weekday: now.toLocaleDateString(undefined, { weekday: "long" }),
      full: now.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }),
    };
  }, []);

  const todayCourses = useMemo(() => {
    const list = Array.isArray(timetable) ? timetable : [];
    return list
      .filter((t) => t.period_number >= 1 && t.period_number <= 7)
      .sort((a, b) => a.period_number - b.period_number);
  }, [timetable]);

  const navItems: NavItem[] = useMemo(
    () => [
      { key: "home", label: "Home", icon: Home, type: "scroll", target: "top" },
      { key: "attendance", label: "Attendance", icon: BookOpen, type: "route", target: "/student/attendance" },
      { key: "updates", label: "Updates", icon: Megaphone, type: "route", target: "/student/announcements" },
      { key: "profile", label: "Profile", icon: User2, type: "route", target: "/student/profile" },
      { key: "courses", label: "Courses", icon: GraduationCap, type: "scroll", target: "section-courses" },
      { key: "analytics", label: "Analytics", icon: BarChart3, type: "scroll", target: "section-performance" },
      { key: "settings", label: "Settings", icon: Settings, type: "scroll", target: "section-actions" },
    ],
    [],
  );

  const handleNav = (item: NavItem) => {
    setActiveNav(item.key);
    if (item.type === "route") {
      navigate(item.target);
      return;
    }

    const el = item.target === "top" ? document.documentElement : document.getElementById(item.target);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const initials = useMemo(() => {
    const name: string = student?.full_name || "Student";
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n.charAt(0).toUpperCase())
      .join("");
  }, [student?.full_name]);

  const logout = () => {
    try {
      sessionStorage.removeItem("student");
    } catch {
      // ignore
    }
    navigate("/login-selection");
  };

  const ProgressCircle = ({ percentage }: { percentage: number | null }) => {
    const pct = typeof percentage === "number" ? Math.max(0, Math.min(100, percentage)) : null;
    const size = 120;
    const strokeWidth = 10;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = pct === null ? circumference : circumference * (1 - pct / 100);
    const good = pct !== null && pct >= 75;

    return (
      <div className="relative" style={{ width: size, height: size }} aria-label="Attendance progress">
        <svg className="-rotate-90" width={size} height={size} role="img">
          <defs>
            <linearGradient id="successGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="hsl(var(--success-1))" />
              <stop offset="100%" stopColor="hsl(var(--success-2))" />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={good ? "url(#successGradient)" : "hsl(var(--destructive))"}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: "stroke-dashoffset 0.7s ease, stroke 0.3s ease" }}
            className="motion-reduce:transition-none"
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <div className="text-[28px] leading-none font-bold text-foreground">
              {pct === null ? "—" : `${pct.toFixed(1)}%`}
            </div>
            <div className="text-[13px] text-muted-foreground">Attendance</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Fixed sidebar (desktop/tablet) */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 z-40 bg-card border-r border-border shadow-card">
        <div className="h-full w-[80px] desktop:w-[260px] flex flex-col">
          <div className="p-4 desktop:p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white shadow-card">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="hidden desktop:block">
                <div className="text-sm uppercase tracking-wide text-muted-foreground">Student</div>
                <div className="text-lg font-bold text-gradient-primary leading-tight">Dashboard</div>
              </div>
            </div>
          </div>

          <nav className="px-3 desktop:px-4 space-y-2" aria-label="Primary navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNav(item)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-colors duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted",
                  )}
                >
                  <Icon className={cn("w-5 h-5", active ? "text-primary" : "text-muted-foreground")} />
                  <span className="hidden desktop:inline text-sm font-medium truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto p-3 desktop:p-4">
            <div className="rounded-xl bg-muted p-3 desktop:p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white font-bold">
                  {initials}
                </div>
                <div className="hidden desktop:block min-w-0">
                  <div className="font-semibold text-foreground truncate">{student?.full_name || "Student"}</div>
                  <div className="text-[13px] text-muted-foreground truncate">
                    {student?.roll_number || classInfo?.class_name || ""}
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center"
                  onClick={logout}
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden desktop:inline">Logout</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile top nav */}
      <div className="md:hidden sticky top-0 z-50 bg-card border-b border-border shadow-card">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white shadow-card">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-gradient-primary leading-tight">Student Dashboard</div>
                <div className="text-[13px] text-muted-foreground">{dateParts.full}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="h-10 w-10 rounded-lg border border-border bg-background hover:bg-muted transition-colors duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4 mx-auto" />
            </button>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="Mobile navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNav(item)}
                  className={cn(
                    "flex items-center gap-2 whitespace-nowrap px-4 py-2 rounded-xl border transition-colors duration-300 ease-out",
                    active ? "bg-primary/10 text-primary border-primary/20" : "bg-background text-foreground border-border hover:bg-muted",
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="md:pl-[80px] desktop:pl-[260px]">
        <div className="px-5 py-6 md:px-[30px] md:py-[30px] animate-fade-in-up motion-reduce:animate-none" id="top">
          <header className="hidden md:flex items-start justify-between gap-6 mb-6">
            <div>
              <h1 className="text-[28px] font-bold text-foreground">Student Dashboard</h1>
              <div className="text-[14px] text-muted-foreground mt-1">
                {student?.full_name || "Student"}
                {classInfo?.class_name ? ` • ${classInfo.class_name}` : ""}
              </div>
            </div>
            <div className="rounded-xl bg-card border border-border shadow-card px-4 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <CalendarDays className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">{dateParts.weekday}</div>
                <div className="text-[13px] text-muted-foreground">{dateParts.full}</div>
              </div>
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 desktop:grid-cols-3 gap-[25px]">
            {/* Courses & Schedule */}
            <Card
              id="section-courses"
              className="bg-card shadow-card rounded-xl border border-border p-6 transition-all duration-300 ease-out hover:-translate-y-[5px] motion-reduce:hover:translate-y-0 motion-reduce:transition-none"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-[22px] font-bold text-gradient-primary">Courses & Schedule</h2>
                  <p className="text-[14px] text-muted-foreground mt-1">Today’s timetable (1st–7th hour)</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-primary" />
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {loadingTimetable ? (
                  <div className="text-[14px] text-muted-foreground">Loading timetable…</div>
                ) : todayCourses.length > 0 ? (
                  todayCourses.map((t) => (
                    <div key={t.period_number} className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="font-bold text-foreground truncate">{t.subject_name || t.subject || "—"}</div>
                        <div className="text-[13px] text-muted-foreground">Course</div>
                      </div>
                      <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-[13px] font-semibold text-primary">
                        Hour {t.period_number}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-[14px] text-muted-foreground">No classes scheduled for today.</div>
                )}
              </div>
            </Card>

            {/* Performancsdsde */}
            <Card
              id="section-performance"
              className="bg-card shadow-card rounded-xl border border-border p-6 transition-all duration-300 ease-out hover:-translate-y-[5px] motion-reduce:hover:translate-y-0 motion-reduce:transition-none"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-[22px] font-bold text-gradient-primary">Attendance</h2>
                  <p className="text-[14px] text-muted-foreground mt-1">Academic metrics overview</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-primary" />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-center">
                <ProgressCircle percentage={attendancePercentage} />
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] text-muted-foreground">Eligibility</span>
                  <span
                    className={cn(
                      "text-[14px] font-bold",
                      attendancePercentage !== null && attendancePercentage >= 75 ? "text-success" : "text-warning",
                    )}
                  >
                    {attendancePercentage !== null && attendancePercentage >= 75 ? "Good" : "Needs Attention"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[13px] text-muted-foreground">Department</span>
                  <span className="text-[14px] font-bold text-primary">{classInfo?.department || "—"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[13px] text-muted-foreground">Class</span>
                  <span className="text-[14px] font-bold text-foreground">{classInfo?.class_name || "—"}</span>
                </div>
              </div>
            </Card>

            {/* Updates */}
            <Card
              className="bg-card shadow-card rounded-xl border border-border p-6 transition-all duration-300 ease-out hover:-translate-y-[5px] motion-reduce:hover:translate-y-0 motion-reduce:transition-none"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-[22px] font-bold text-gradient-primary">Updates</h2>
                  <p className="text-[14px] text-muted-foreground mt-1">Latest notifications</p>
                </div>
                <div className="w-12 h-12 rounded-xl gradient-warning flex items-center justify-center shadow-card">
                  <Megaphone className="w-6 h-6 text-white" />
                </div>
              </div>

              <div className="mt-5">
                {announcement ? (
                  <div className="space-y-3">
                    <div className="pb-3 border-b border-border">
                      <div className="font-bold text-foreground">{announcement.title || "Announcement"}</div>
                      <div className="text-[14px] text-muted-foreground mt-1 max-h-[4.5rem] overflow-hidden">{announcement.message}</div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => navigate("/student/announcements")}
                    >
                      View all updates
                    </Button>
                  </div>
                ) : (
                  <div className="text-[14px] text-muted-foreground">No new updates.</div>
                )}
              </div>
            </Card>

            {/* Quick Actions */}
            <Card
              id="section-actions"
              className="md:col-span-2 desktop:col-span-3 bg-card shadow-card rounded-xl border border-border p-6 transition-all duration-300 ease-out hover:-translate-y-[5px] motion-reduce:hover:translate-y-0 motion-reduce:transition-none"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-[22px] font-bold text-gradient-primary">Quick Actions</h2>
                  <p className="text-[14px] text-muted-foreground mt-1">Shortcuts to common tasks</p>
                </div>
                <div className="w-12 h-12 rounded-xl gradient-purple flex items-center justify-center shadow-card">
                  <Home className="w-6 h-6 text-white" />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <Button
                  type="button"
                  className="rounded-lg px-6 py-3 h-auto text-white bg-gradient-to-r from-primary to-brand-primaryLight hover:from-primary/90 hover:to-brand-primaryLight/90 transition-colors duration-300 ease-out"
                  onClick={() => navigate("/student/attendance")}
                >
                  <BookOpen className="w-4 h-4" />
                  Attendance
                </Button>
                <Button
                  type="button"
                  className="rounded-lg px-6 py-3 h-auto text-white bg-gradient-to-r from-brand-secondaryBlue to-primary hover:opacity-95 transition-colors duration-300 ease-out"
                  onClick={() => navigate("/student/results")}
                >
                  <BarChart3 className="w-4 h-4" />
                  Analytics
                </Button>
                <Button
                  type="button"
                  className="rounded-lg px-6 py-3 h-auto text-white bg-gradient-to-r from-brand-teal to-primary hover:opacity-95 transition-colors duration-300 ease-out"
                  onClick={() => navigate("/student/announcements")}
                >
                  <Megaphone className="w-4 h-4" />
                  Updates
                </Button>
                <Button
                  type="button"
                  className="rounded-lg px-6 py-3 h-auto text-white bg-gradient-to-r from-brand-purple1 to-brand-purple2 hover:opacity-95 transition-colors duration-300 ease-out"
                  onClick={() => navigate("/student/profile")}
                >
                  <User2 className="w-4 h-4" />
                  Profile
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
