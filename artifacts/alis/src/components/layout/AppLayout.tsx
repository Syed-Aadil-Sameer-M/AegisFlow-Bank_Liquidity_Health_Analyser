import React from "react";
import Sidebar from "./Sidebar";
import { Shield } from "lucide-react";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur flex items-center px-6 shrink-0 z-10 sticky top-0">
          <div className="flex items-center gap-2 text-primary font-mono text-xs font-semibold tracking-widest uppercase">
            <Shield className="h-4 w-4" />
            <span>ALIS System Active // Status: Nominal</span>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-xs text-muted-foreground font-mono">LIVE CONNECTION</span>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}