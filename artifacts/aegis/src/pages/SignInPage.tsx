import { Link } from "wouter";
import { SignIn } from "@clerk/react";
import { ArrowLeft, Compass, Siren, Sparkles } from "lucide-react";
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

          <div className="mt-10 grid max-w-md gap-3">
            {[
              { icon: Sparkles, text: "Smart skill + location matching" },
              { icon: Compass, text: "GPS exit guidance for every alert" },
              { icon: Siren, text: "One-tap siren broadcast" },
            ].map((b, i) => {
              const Icon = b.icon;
              return (
                <div
                  key={i}
                  className="glass flex items-center gap-3 rounded-xl px-4 py-3"
                >
                  <Icon className="h-4 w-4 text-violet-300" />
                  <span className="text-sm">{b.text}</span>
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
        <SignIn
          routing="path"
          path={`${basePath}/sign-in`}
          signUpUrl={`${basePath}/sign-up`}
        />
      </div>
    </div>
  );
}
