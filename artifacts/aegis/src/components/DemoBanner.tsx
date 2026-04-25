import { Link, useLocation } from "wouter";
import { Sparkles, X, ShieldCheck, Users } from "lucide-react";
import { Logo } from "@/components/Logo";
import { clearDemoMode, type DemoRole } from "@/lib/demoData";

interface Props {
  role: DemoRole;
}

export function DemoBanner({ role }: Props) {
  const [, setLocation] = useLocation();
  function exit() {
    clearDemoMode();
    setLocation("/");
  }
  return (
    <div className="sticky top-0 z-40 border-b border-violet-400/20 bg-gradient-to-r from-violet-500/15 via-sky-500/10 to-emerald-500/15 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <Logo />
          <span className="hidden text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-200/80 sm:inline">
            Demo Mode
          </span>
        </Link>
        <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
          <Sparkles className="h-3.5 w-3.5 text-violet-300" />
          You're previewing the {role === "admin" ? "Operator" : "Volunteer"} experience with sample data.
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={role === "admin" ? "/demo/volunteer" : "/demo/admin"}
            className="hidden items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white hover:bg-white/10 sm:inline-flex"
            data-testid="link-demo-switch"
          >
            {role === "admin" ? (
              <>
                <Users className="h-3.5 w-3.5 text-violet-300" /> Try volunteer view
              </>
            ) : (
              <>
                <ShieldCheck className="h-3.5 w-3.5 text-sky-300" /> Try admin view
              </>
            )}
          </Link>
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-violet-500 to-sky-500 px-3 py-1 text-xs font-semibold text-white shadow-lg shadow-violet-500/30 hover:opacity-95"
            data-testid="link-demo-signup"
          >
            Sign up free
          </Link>
          <button
            onClick={exit}
            className="rounded-md border border-white/10 p-1 text-muted-foreground hover:bg-white/5 hover:text-white"
            aria-label="Exit demo"
            data-testid="button-demo-exit"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
