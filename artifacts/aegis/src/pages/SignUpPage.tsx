import { Link } from "wouter";
import { SignUp } from "@clerk/react";
import { ArrowLeft, Compass, Siren, Sparkles } from "lucide-react";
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

          <div className="mt-10 grid max-w-md gap-3">
            {[
              { icon: Sparkles, text: "Get matched to tasks that fit you" },
              { icon: Compass, text: "Receive personalised exit directions" },
              { icon: Siren, text: "Stay safe with real-time alerts" },
            ].map((b, i) => {
              const Icon = b.icon;
              return (
                <div
                  key={i}
                  className="glass flex items-center gap-3 rounded-xl px-4 py-3"
                >
                  <Icon className="h-4 w-4 text-emerald-300" />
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
        <SignUp
          routing="path"
          path={`${basePath}/sign-up`}
          signInUrl={`${basePath}/sign-in`}
        />
      </div>
    </div>
  );
}
