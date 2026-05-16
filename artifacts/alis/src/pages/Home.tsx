import { Link } from "wouter";
import { ShieldAlert, Activity, BarChart3, Database } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="py-6 px-8 flex items-center justify-between border-b border-border bg-card/50 backdrop-blur fixed top-0 w-full z-10">
        <div className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL.replace(/\/$/, "")}/logo.svg`} alt="ALIS Logo" className="h-10" />
        </div>
        <div className="flex gap-4">
          <Link href="/sign-in">
            <div className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
              Sign In
            </div>
          </Link>
          <Link href="/sign-up">
            <div className="px-4 py-2 text-sm font-bold bg-primary text-primary-foreground rounded-sm hover:bg-primary/90 cursor-pointer transition-colors">
              Deploy Instance
            </div>
          </Link>
        </div>
      </header>

      <main className="flex-1 mt-20 flex flex-col">
        {/* Hero Section */}
        <section className="relative px-8 py-24 md:py-32 flex flex-col items-center text-center overflow-hidden border-b border-border">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-background to-background -z-10"></div>
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-mono mb-8 uppercase tracking-widest">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            System v2.4 Live
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight max-w-4xl mb-6">
            Predict Liquidity Crises <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">Before They Happen</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 font-light">
            Aegis Liquidity Intelligence System (ALIS) provides bank risk officers with a real-time, AI-driven command center to detect anomalies, forecast balances, and avert collapse.
          </p>
          
          <div className="flex gap-4">
            <Link href="/sign-up">
              <div className="px-8 py-4 text-base font-bold bg-primary text-primary-foreground rounded-sm hover:bg-primary/90 cursor-pointer transition-colors shadow-[0_0_20px_rgba(0,229,255,0.3)]">
                Initialize ALIS Core
              </div>
            </Link>
            <Link href="/sign-in">
              <div className="px-8 py-4 text-base font-medium border border-border bg-card text-foreground rounded-sm hover:bg-muted cursor-pointer transition-colors">
                Access Dashboard
              </div>
            </Link>
          </div>
        </section>

        {/* Features Grid */}
        <section className="px-8 py-24 bg-card/30">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Four Pillars of Defense</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Our multi-layered intelligence architecture continuously monitors, assesses, and simulates conditions to ensure survival.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                {
                  icon: Activity,
                  title: "Real-Time Telemetry",
                  desc: "Connect your core banking system to monitor cash flows, deposits, and LCR ratios with millisecond latency."
                },
                {
                  icon: ShieldAlert,
                  title: "Anomaly & Panic Detection",
                  desc: "Machine learning models identify subtle withdrawal patterns indicative of a bank run before it accelerates."
                },
                {
                  icon: BarChart3,
                  title: "30-Day Predictive Engine",
                  desc: "Forecast future balances and net flows with high-confidence predictive bands to see exactly when liquidity tightens."
                },
                {
                  icon: Database,
                  title: "Stress Simulation",
                  desc: "Run what-if scenarios—contagion, market crashes, or interest rate shocks—to evaluate systemic resilience."
                }
              ].map((feature, i) => (
                <div key={i} className="p-8 border border-border bg-card rounded-sm hover:border-primary/50 transition-colors group">
                  <feature.icon className="h-10 w-10 text-primary mb-6 group-hover:scale-110 transition-transform" />
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 border-t border-border text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} Aegis Liquidity Intelligence System. Classified Intelligence.</p>
      </footer>
    </div>
  );
}