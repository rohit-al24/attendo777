import React from "react";

const Credits = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background to-muted/30 p-8">
      <h1 className="text-3xl font-bold mb-4 text-primary">Credits</h1>
      <div className="max-w-xl text-center text-lg space-y-4">
        <p>This app was developed by the Attendo Team.</p>
        <p>Special thanks to all contributors, faculty, and students who helped shape this platform.</p>
        <p className="text-muted-foreground">For feedback or support, contact <a href="mailto:support@attendo.edu" className="underline text-primary">support@attendo.edu</a></p>
      </div>
    </div>
  );
};

export default Credits;
