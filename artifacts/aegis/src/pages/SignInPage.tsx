import { Link } from "wouter";
import { SignIn } from "@clerk/react";
import {
  ArrowLeft,
  Compass,
  ShieldCheck,
  Siren,
  Sparkles,
  Users,
} from "lucide-react";
import { Logo } from "@/components/Logo";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function SignInPage() {
  return (
    <div className="grid min-h-[100dvh] lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_30%_0%,rgba(124,58,237,0.35),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_70%_100%,rgba(16,185,129,0.20),transparent_70%)]" />

        <div className="relative">
          <Link href="/" className="inline-flex">
            <Logo />
          </Link>
        </div>

        <div className="relative">
          <h1 className="max-w-lg text-4xl font-bold leading-tight tracking-tight">
            The calm{" "}
            <span className="gradient-text">command center</span>
            <br /> for human response.
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            Sign in to coordinate volunteers, dispatch tasks, and broadcast
            emergency exits in real time.
          </p>

          <div className="mt-8 grid max-w-md grid-cols-2 gap-3">
            <div className="glass relative overflow-hidden rounded-2xl p-4">
              <div className="absolute inset-0 -z-10 bg-gradient-to-br from-violet-500/15 via-violet-500/5 to-transparent" />
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                  <Users className="h-4 w-4 text-violet-300" />
                </div>
                <span className="text-sm font-semibold">Volunteer</span>
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                Pick up matched tasks & receive live exit guidance.
              </p>
            </div>
            <div className="glass relative overflow-hidden rounded-2xl p-4">
              <div className="absolute inset-0 -z-10 bg-gradient-to-br from-sky-500/15 via-sky-500/5 to-transparent" />
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                  <ShieldCheck className="h-4 w-4 text-sky-300" />
                </div>
                <span className="text-sm font-semibold">Administrator</span>
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                Dispatch tasks, broadcast alerts, run live ops.
              </p>
            </div>
          </div>

          <div className="mt-5 grid max-w-md gap-2">
            {[
              { icon: Sparkles, text: "Smart skill + location matching" },
              { icon: Compass, text: "GPS exit guidance for every alert" },
              { icon: Siren, text: "One-tap siren broadcast" },
            ].map((b, i) => {
              const Icon = b.icon;
              return (
                <div
                  key={i}
                  className="glass flex items-center gap-3 rounded-xl px-3.5 py-2.5"
                >
                  <Icon className="h-3.5 w-3.5 text-violet-300" />
                  <span className="text-xs">{b.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative text-xs text-muted-foreground">
          © {new Date().getFullYear()} Aegis Operations
        </div>
      </div>

      {/* Right form panel */}
      <div className="relative flex flex-col items-center justify-center px-4 py-12 sm:px-8">
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 lg:hidden">
          <Link href="/" className="inline-flex">
            <Logo />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-white"
            data-testid="link-back-home"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
        </div>
        <Link
          href="/demo"
          className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-200 hover:bg-violet-500/20"
          data-testid="link-signin-demo"
        >
          <Sparkles className="h-3 w-3" /> Try the free demo — no email needed
        </Link>
        <SignIn
          routing="path"
          path={`${basePath}/sign-in`}
          signUpUrl={`${basePath}/sign-up`}
        />
      </div>
    </div>
  );
}
