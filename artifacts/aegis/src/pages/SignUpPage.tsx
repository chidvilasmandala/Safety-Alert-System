import { Link } from "wouter";
import { SignUp } from "@clerk/react";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Sparkles,
  ShieldCheck,
  Siren,
  Users,
} from "lucide-react";
import { Logo } from "@/components/Logo";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function SignUpPage() {
  return (
    <div className="grid min-h-[100dvh] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_30%_0%,rgba(56,189,248,0.30),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_70%_100%,rgba(124,58,237,0.25),transparent_70%)]" />

        <div className="relative">
          <Link href="/" className="inline-flex">
            <Logo />
          </Link>
        </div>

        <div className="relative">
          <h1 className="max-w-lg text-4xl font-bold leading-tight tracking-tight">
            Join the{" "}
            <span className="gradient-text">response network</span>.
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            Create your free account to volunteer, run an operation, or both.
            Takes 60 seconds.
          </p>

          <div className="mt-8 max-w-md">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              After sign-up you'll choose a path
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="glass relative overflow-hidden rounded-2xl p-4">
                <div className="absolute inset-0 -z-10 bg-gradient-to-br from-violet-500/15 via-violet-500/5 to-transparent" />
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                    <Users className="h-4 w-4 text-violet-300" />
                  </div>
                  <span className="text-sm font-semibold">Volunteer</span>
                </div>
                <ul className="mt-3 space-y-1 text-[11px] text-muted-foreground">
                  <li>· Smart-matched tasks</li>
                  <li>· GPS exit guidance</li>
                  <li>· Live impact tracker</li>
                </ul>
              </div>
              <div className="glass relative overflow-hidden rounded-2xl p-4">
                <div className="absolute inset-0 -z-10 bg-gradient-to-br from-sky-500/15 via-sky-500/5 to-transparent" />
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                    <ShieldCheck className="h-4 w-4 text-sky-300" />
                  </div>
                  <span className="text-sm font-semibold">Administrator</span>
                </div>
                <ul className="mt-3 space-y-1 text-[11px] text-muted-foreground">
                  <li>· Dispatch & auto-match</li>
                  <li>· Broadcast sirens</li>
                  <li>· Live ops console</li>
                </ul>
              </div>
            </div>

            <div className="mt-5 grid gap-2">
              {[
                {
                  icon: Sparkles,
                  text: "Skill, location & availability collected in one quick step",
                },
                {
                  icon: Compass,
                  text: "Auto-detect GPS for navigation to dispatched tasks",
                },
                {
                  icon: Siren,
                  text: "Opt in to emergency alerts the moment you confirm",
                },
              ].map((b, i) => {
                const Icon = b.icon;
                return (
                  <div
                    key={i}
                    className="glass flex items-center gap-3 rounded-xl px-3.5 py-2.5"
                  >
                    <Icon className="h-3.5 w-3.5 text-emerald-300" />
                    <span className="text-xs">{b.text}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center gap-2 text-[11px] text-muted-foreground">
              <ArrowRight className="h-3.5 w-3.5 text-violet-300" />
              Pick your role on the next screen — switch any time later.
            </div>
          </div>
        </div>

        <div className="relative text-xs text-muted-foreground">
          © {new Date().getFullYear()} Aegis Operations
        </div>
      </div>

      <div className="relative flex flex-col items-center justify-center px-4 py-12 sm:px-8">
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 lg:hidden">
          <Link href="/" className="inline-flex">
            <Logo />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
        </div>
        <Link
          href="/demo"
          className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-200 hover:bg-violet-500/20"
          data-testid="link-signup-demo"
        >
          <Sparkles className="h-3 w-3" /> Skip — try the free demo without an email
        </Link>
        <SignUp
          routing="path"
          path={`${basePath}/sign-up`}
          signInUrl={`${basePath}/sign-in`}
        />
      </div>
    </div>
  );
}
