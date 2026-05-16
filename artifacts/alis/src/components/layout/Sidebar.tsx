import { Link, useLocation } from "wouter";
import { useClerk } from "@clerk/react";
import { 
  Activity, 
  BarChart2, 
  BrainCircuit, 
  Database, 
  LayoutDashboard, 
  LogOut, 
  ShieldAlert, 
  Timer
} from "lucide-react";

export default function Sidebar() {
  const [location] = useLocation();
  const { signOut } = useClerk();

  const navigation = [
    { name: "Command Center", href: "/dashboard", icon: LayoutDashboard },
    { name: "Risk Engine", href: "/risk", icon: ShieldAlert },
    { name: "Survival Timeline", href: "/survival", icon: Timer },
    { name: "Predictions", href: "/predictions", icon: Activity },
    { name: "Stress Scenarios", href: "/scenarios", icon: BarChart2 },
    { name: "AI Insights", href: "/insights", icon: BrainCircuit },
    { name: "Data Input", href: "/data-input", icon: Database },
  ];

  return (
    <div className="w-64 bg-card border-r border-border h-screen flex flex-col hidden md:flex shrink-0">
      <div className="p-6">
        <Link href="/">
          <div className="flex items-center gap-3 cursor-pointer">
            <img src={`${import.meta.env.BASE_URL.replace(/\/$/, "")}/logo.svg`} alt="ALIS Logo" className="h-8" />
          </div>
        </Link>
      </div>

      <div className="px-4 py-2">
        <div className="text-xs font-semibold text-muted-foreground tracking-wider mb-2 uppercase px-2">
          Intelligence Layers
        </div>
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <div className={`flex items-center gap-3 px-3 py-2 rounded-sm text-sm font-medium transition-colors cursor-pointer ${
                  isActive 
                    ? "bg-primary/10 text-primary border-l-2 border-primary" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground border-l-2 border-transparent"
                }`}>
                  <item.icon className={`h-4 w-4 ${isActive ? "text-primary" : ""}`} />
                  {item.name}
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-4 border-t border-border">
        <button
          onClick={() => signOut({ redirectUrl: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" })}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-sm text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}