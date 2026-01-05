import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  BookOpen,
  Megaphone,
  User2,
  Menu,
  X,
  Sparkles,
  FileBarChart,
  MessageSquare,
  Vote,
} from "lucide-react";

// Bottom tabs (kept minimal for mobile)
const tabs = [
  { path: "/student-dashboard", label: "Home", icon: Home },
  { path: "/student/attendance", label: "Attendance", icon: BookOpen },
  { path: "/student/announcements", label: "Updates", icon: Megaphone },
  { path: "/student/profile", label: "Profile", icon: User2 },
];

// Full menu items shown in the slide menu
const menuItems = [
  { path: "/student-dashboard", label: "Home", icon: Home },
  { path: "/student/attendance", label: "Attendance", icon: BookOpen },
  { path: "/student/announcements", label: "Announcements", icon: Megaphone },
  { path: "/student/results", label: "Results", icon: FileBarChart },
  { path: "/student/votings", label: "Votings", icon: Vote },
  { path: "/student/feedback", label: "Feedback", icon: MessageSquare },
  { path: "/student/profile", label: "Profile", icon: User2 },
  { path: "/student/credits", label: "Credits", icon: Sparkles },
];

const StudentTabBar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  // Listen for a global event to open/close the student menu (dispatched from MobileHeader)
  React.useEffect(() => {
    const openHandler = () => setOpen(true);
    const closeHandler = () => setOpen(false);
    window.addEventListener('open-student-menu', openHandler as EventListener);
    window.addEventListener('close-student-menu', closeHandler as EventListener);
    return () => {
      window.removeEventListener('open-student-menu', openHandler as EventListener);
      window.removeEventListener('close-student-menu', closeHandler as EventListener);
    };
  }, []);

  return (
    <>
      {/* Slide menu overlay */}
      <div
        className={`fixed inset-0 z-40 transition-opacity duration-300 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`absolute left-0 top-0 bottom-0 w-4/5 max-w-xs bg-white shadow-2xl transform transition-transform duration-300 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
          aria-hidden={!open}
        >
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Menu</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-md hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <nav className="p-4">
            <ul className="space-y-2">
              {menuItems.map(({ path, label, icon: Icon }) => (
                <li key={path}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(path);
                      setOpen(false);
                    }}
                    className="w-full text-left flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50"
                  >
                    <Icon className="w-5 h-5 text-slate-700" />
                    <span className="font-medium">{label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>

      {/* Bottom navigation - hidden when menu open */}
      <nav
        aria-label="Student navigation"
        style={{
          width: "100%",
          zIndex: 60,
          background: "#ffffffcc",
          backdropFilter: "saturate(180%) blur(6px)",
          borderTop: "1px solid rgba(0,0,0,0.06)",
          paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)",
          paddingTop: 6,
        }}
        className="safe-top"
      >
        <div className="max-w-screen-sm mx-auto relative">
          <div
            className={`grid grid-cols-4 transition-transform duration-300 ${
              open ? "translate-y-20 opacity-0 pointer-events-none" : "translate-y-0 opacity-100"
            }`}
          >
            {tabs.map(({ path, label, icon: Icon }) => {
              const active = location.pathname === path;
              return (
                <button
                  key={path}
                  type="button"
                  onClick={() => navigate(path)}
                  className={`flex flex-col items-center justify-center py-2 text-xs ${
                    active ? "text-primary" : "text-foreground/70"
                  }`}
                  style={{ background: "transparent", border: "none" }}
                >
                  <Icon className="w-5 h-5 mb-0.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
};

export default StudentTabBar;
