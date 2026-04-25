import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { setDemoMode, type DemoRole } from "@/lib/demoData";

const roles: Array<{
  id: DemoRole;
  title: string;
  blurb: string;
  bullets: string[];
  Icon: typeof Users;
  gradient: string;
}> = [
  {
    id: "volunteer",
    title: "Volunteer view",
    blurb: "Receive matched tasks and live navigation to dispatch points.",
    bullets: [
      "Smart-matched task feed",
      "Live distance + bearing to each dispatch",
      "One-tap accept & status updates",
    ],
    Icon: Users,
    gradient: "from-violet-500/30 via-violet-500/10 to-transparent",
  },
  {
    id: "admin",
    title: "Operator view",
    blurb: "Dispatch tasks, auto-match volunteers and broadcast emergency sirens.",
    bullets: [
      "Live ops console with stats",
      "Auto-assign by skill + distance",
      "Geo-aware emergency broadcast",
    ],
    Icon: ShieldCheck,
    gradient: "from-sky-500/30 via-sky-500/10 to-transparent",
  },
];

export default function DemoSelector() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    document.title = "Try the demo · Aegis";
  }, []);

  function pick(role: DemoRole) {
    setDemoMode(role);
    setLocation(`/demo/${role}`);
  }

  return (
    <div className="relative min-h-[100dvh] overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_25%_10%,rgba(124,58,237,0.30),transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_55%_at_80%_90%,rgba(56,189,248,0.25),transparent_70%)]" />

      <div className="relative mx-auto flex min-h-[100dvh] max-w-5xl flex-col px-4 py-8 sm:px-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex">
            <Logo />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-white"
            data-testid="link-demo-home"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
        </div>

        <div className="my-auto flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-200">
            <Sparkles className="h-3 w-3" /> Demo mode · no sign-up
          </div>
          <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Pick a role to <span className="gradient-text">try Aegis</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
            Explore the dashboard with sample data — no email required. Switch
            between volunteer and operator views any time.
          </p>

          <div className="mt-10 grid w-full gap-4 sm:grid-cols-2">
            {roles.map((r, i) => {
              const Icon = r.Icon;
              return (
                <motion.button
                  key={r.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -4 }}
                  onClick={() => pick(r.id)}
                  className="glass relative overflow-hidden rounded-3xl p-6 text-left transition hover:border-white/20"
                  data-testid={`button-demo-${r.id}`}
                >
                  <div
                    className={`absolute inset-0 -z-10 bg-gradient-to-br ${r.gradient}`}
                  />
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <div className="text-base font-bold">{r.title}</div>
                      <div className="text-xs text-muted-foreground">{r.blurb}</div>
                    </div>
                  </div>
                  <ul className="mt-5 space-y-1.5 text-sm text-muted-foreground">
                    {r.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 rounded-full bg-violet-300" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-200">
                    Enter demo <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </motion.button>
              );
            })}
          </div>

          <p className="mt-8 text-xs text-muted-foreground">
            Want to use it for real?{" "}
            <Button asChild variant="link" className="h-auto p-0 text-xs text-violet-300">
              <Link href="/sign-up">Create a free account</Link>
            </Button>
          </p>
        </div>
      </div>
    </div>
  );
}
