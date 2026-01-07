import React from "react";
import MobileHeader from "@/components/MobileHeader";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GraduationCap, Users, Shield } from "lucide-react";
import attendoLogo from "@/assets/pc.png";
import orgLogo from "@/assets/images.jpg";

const LoginSelection = () => {
  const navigate = useNavigate();

  const loginOptions = [
    {
      title: "Student Login",
      icon: GraduationCap,
      path: "/student-login",
    },
    {
      title: "Faculty Login",
      icon: Users,
      path: "/faculty-login",
    },
    {
      title: "Admin Login",
      icon: Shield,
      path: "/admin-login",
    }
  ];

  return (
    <div className="min-h-screen w-full bg-background">
      <MobileHeader title="Welcome" />

      <main className="container max-w-md mx-auto px-4 py-8 space-y-6">
        <Card className="shadow-sm">
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-center gap-6">
              <div className="w-16 h-16 rounded-full bg-card border border-border flex items-center justify-center overflow-hidden">
                <img src={attendoLogo} alt="Attendo" className="w-10 h-10 object-contain" />
              </div>
              <div className="w-16 h-16 rounded-full bg-card border border-border flex items-center justify-center overflow-hidden">
                <img src={orgLogo} alt="Org Logo" className="w-10 h-10 object-contain" />
              </div>
            </div>

            <div className="text-center space-y-2">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">Attendo</h1>
              <p className="text-sm text-muted-foreground">Choose your role to continue</p>
            </div>

            <div className="space-y-3">
              {loginOptions.map((option) => (
                <Button
                  key={option.title}
                  variant="tile"
                  size="tile"
                  className="w-full justify-start gap-4"
                  onClick={() => navigate(option.path)}
                >
                  <span className="flex items-center justify-center w-11 h-11 rounded-lg bg-primary/10">
                    {React.createElement(option.icon, { className: "w-6 h-6 text-primary" })}
                  </span>
                  <span className="text-base font-semibold">{option.title.replace(" Login", "")}</span>
                </Button>
              ))}
            </div>

            <p className="text-center text-xs text-muted-foreground">© 2025 Attendo. All rights reserved.</p>
          </div>
        </Card>
      </main>
    </div>
  );
};

export default LoginSelection;
