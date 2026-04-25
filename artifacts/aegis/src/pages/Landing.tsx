import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  Compass,
  Globe2,
  Heart,
  Hospital,
  MapPin,
  Network,
  Radio,
  Shield,
  Siren,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { useGetStats } from "@workspace/api-client-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const HERO_VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260210_031346_d87182fb-b0af-4273-84d1-c6fd17d6bf0f.mp4";

function GlassVideoHeroArt() {
  return (
    <div
      className="relative mx-auto flex h-[460px] w-full max-w-xl items-center justify-center sm:h-[520px]"
      style={{ perspective: 1400 }}
    >
      {/* Ambient halo behind the floating panel */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(167,139,250,0.40),transparent_60%),radial-gradient(circle_at_70%_70%,rgba(56,189,248,0.32),transparent_60%)] blur-2xl" />

      {/* Floating glass-video panel — gently rotating for a 3D feel */}
      <motion.div
        initial={{ opacity: 0, y: 28, rotateX: -10, rotateY: 8 }}
        animate={{
          opacity: 1,
          y: [0, -10, 0],
          rotateX: [-2, 2, -2],
          rotateY: [6, -6, 6],
        }}
        transition={{
          opacity: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
          y: { duration: 7, repeat: Infinity, ease: "easeInOut" },
          rotateX: { duration: 11, repeat: Infinity, ease: "easeInOut" },
          rotateY: { duration: 13, repeat: Infinity, ease: "easeInOut" },
        }}
        style={{ transformStyle: "preserve-3d" }}
        className="glass-strong relative h-[420px] w-[88%] overflow-hidden rounded-[28px] border border-[rgba(167,139,250,0.35)] p-0 glow-violet"
      >
        {/* Video background */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 z-0 h-full w-full object-cover"
        >
          <source src={HERO_VIDEO_URL} type="video/mp4" />
        </video>

        {/* Gradient veil to keep text readable on top of video */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-br from-[#0F111E]/80 via-[#0F111E]/30 to-transparent" />
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#0F111E]/95 via-transparent to-transparent" />

        {/* Top tagline pill */}
        <div className="absolute inset-x-0 top-5 z-20 flex justify-center">
          <div className="inline-flex h-[34px] items-center gap-2.5 rounded-[10px] border border-[rgba(167,139,250,0.5)] bg-[rgba(85,80,110,0.4)] px-3 backdrop-blur-xl shadow-[0_0_20px_rgba(124,58,237,0.18),inset_0_1px_0_rgba(255,255,255,0.08)]">
            <span className="rounded-md bg-gradient-to-r from-violet-500 to-sky-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-[0_0_8px_rgba(124,58,237,0.4)]">
              Live
            </span>
            <span className="text-xs font-semibold tracking-wide text-white">
              Aegis Operations · v3.2
            </span>
          </div>
        </div>

        {/* Bottom HUD overlay */}
        <div className="absolute inset-x-4 bottom-4 z-20 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {[
              {
                label: "Volunteers",
                value: "247",
                sub: "+12",
                color: "text-emerald-300",
              },
              {
                label: "Open tasks",
                value: "38",
                sub: "queued",
                color: "text-sky-300",
              },
              {
                label: "Avg match",
                value: "96%",
                sub: "score",
                color: "text-violet-300",
              },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-white/10 bg-[rgba(15,17,30,0.6)] p-2.5 backdrop-blur-xl"
              >
                <div className="text-[9px] uppercase tracking-wider text-muted-foreground">
                  {s.label}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1">
                  <span className={`text-xl font-bold ${s.color}`}>
                    {s.value}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {s.sub}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[rgba(15,17,30,0.65)] px-3 py-2 backdrop-blur-xl">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Online · syncing dispatches
            </div>
            <span className="text-[10px] text-muted-foreground">
              4.2m avg response
            </span>
          </div>
        </div>
      </motion.div>

      {/* Floating alert card */}
      <motion.div
        initial={{ opacity: 0, x: -40, y: -20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 0.4, duration: 0.7 }}
        className="glass absolute -left-2 top-6 z-30 w-56 rounded-2xl p-4 glow-rose animate-float-medium sm:-left-8"
      >
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-rose-300">
          <Siren className="h-3.5 w-3.5" /> Critical alert
        </div>
        <div className="mt-1.5 text-sm font-bold">Crowd surge · Gate B</div>
        <div className="mt-2 flex items-center justify-between text-[11px]">
          <span className="text-muted-foreground">Move</span>
          <span className="text-base font-bold gradient-text">NW</span>
        </div>
      </motion.div>

      {/* Floating match card */}
      <motion.div
        initial={{ opacity: 0, x: 40, y: 20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 0.6, duration: 0.7 }}
        className="glass absolute -right-2 bottom-2 z-30 w-60 rounded-2xl p-4 glow-emerald animate-float-slow sm:-right-8"
      >
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
          <Sparkles className="h-3.5 w-3.5" /> Best match · 96
        </div>
        <div className="mt-1.5 text-sm font-bold">Aria L. → Triage</div>
        <div className="mt-2 grid grid-cols-3 gap-1.5 text-[10px]">
          <div>
            <div className="text-muted-foreground">Skill</div>
            <div className="font-bold">100%</div>
          </div>
          <div>
            <div className="text-muted-foreground">Near</div>
            <div className="font-bold">0.4 km</div>
          </div>
          <div>
            <div className="text-muted-foreground">Avail</div>
            <div className="font-bold">Yes</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function Landing() {
  const { data: stats } = useGetStats();

  const fallbackStats = {
    volunteersConnected: stats?.volunteersConnected ?? 1248,
    tasksCompleted: stats?.tasksCompleted ?? 3416,
    activeAlerts: stats?.activeAlerts ?? 0,
    avgResponseMinutes: stats?.avgResponseMinutes ?? 4.2,
  };

  return (
    <div className="min-h-[100dvh]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/5 bg-background/60 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-white" data-testid="link-features">Features</a>
            <a href="#emergency" className="hover:text-white" data-testid="link-emergency">Emergency mode</a>
            <a href="#how" className="hover:text-white" data-testid="link-how">How it works</a>
            <a href="#use-cases" className="hover:text-white" data-testid="link-use-cases">Use cases</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" data-testid="button-header-sign-in">
              <Link href="/sign-in">Sign in</Link>
            </Button>
            <Button
              asChild
              size="sm"
              className="gap-1.5 bg-gradient-to-r from-violet-500 to-sky-500 text-white hover:from-violet-400 hover:to-sky-400"
              data-testid="button-header-sign-up"
            >
              <Link href="/sign-up">
                Get started <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:py-28">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.08 } },
            }}
          >
            <motion.div
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-muted-foreground"
            >
              <Sparkles className="h-3.5 w-3.5 text-violet-400" />
              Smart matching · GPS exit guidance · Live siren
            </motion.div>
            <motion.h1
              variants={fadeUp}
              className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
              data-testid="text-hero-title"
            >
              <span className="text-white">A calm</span>{" "}
              <span className="gradient-text">command center</span>{" "}
              <span className="text-white">for chaos.</span>
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
            >
              Aegis pairs the right volunteer with the right task in seconds —
              and when an emergency strikes, broadcasts a siren with GPS-based
              exit directions to everyone in the zone. Built for the moments
              that matter most.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="gap-2 bg-gradient-to-r from-violet-500 via-sky-500 to-emerald-500 text-white shadow-lg shadow-violet-500/30 hover:opacity-95"
                data-testid="button-hero-primary"
              >
                <Link href="/sign-up">
                  Launch Aegis free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="gap-2 border-white/15 bg-white/5"
                data-testid="button-hero-demo"
              >
                <Link href="/demo">
                  Try free demo
                  <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                </Link>
              </Button>
              <a href="#how">
                <Button
                  size="lg"
                  variant="ghost"
                  className="gap-2"
                  data-testid="button-hero-secondary"
                >
                  See how it works
                </Button>
              </a>
            </motion.div>
            <motion.div
              variants={fadeUp}
              className="mt-10 flex items-center gap-6 text-xs text-muted-foreground"
            >
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-400" />
                Encrypted · privacy-first
              </div>
              <div className="flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-sky-400" />
                Works anywhere there's a phone
              </div>
            </motion.div>
          </motion.div>

          <div className="lg:pl-6">
            <GlassVideoHeroArt />
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-y border-white/5 bg-white/[0.02]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-12 sm:px-6 md:grid-cols-4">
          {[
            {
              label: "Volunteers connected",
              value: fallbackStats.volunteersConnected,
              icon: Users,
            },
            {
              label: "Tasks completed",
              value: fallbackStats.tasksCompleted,
              icon: Target,
            },
            {
              label: "Active incidents handled",
              value: 142,
              icon: Siren,
            },
            {
              label: "Avg response (min)",
              value: fallbackStats.avgResponseMinutes,
              icon: Zap,
              decimals: 1,
            },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="rounded-2xl"
              >
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                  <Icon className="h-3.5 w-3.5 text-violet-400" />
                  {s.label}
                </div>
                <div className="mt-2 text-3xl font-bold sm:text-4xl">
                  <AnimatedCounter
                    value={s.value}
                    decimals={s.decimals ?? 0}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Problem */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-rose-300">
            The problem
          </span>
          <h2 className="mt-4 text-3xl font-bold sm:text-5xl">
            Coordination breaks down{" "}
            <span className="gradient-text">when it matters most</span>.
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            Spreadsheets, group chats, and walkie-talkies don't scale. The right
            person never reaches the right place in time, and people in danger
            don't know which way is out.
          </p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Manual matching",
              desc: "Admins waste minutes scanning rosters while urgent tasks pile up.",
            },
            {
              title: "Slow crisis response",
              desc: "Bystanders don't know where to evacuate. Volunteers don't know where to go.",
            },
            {
              title: "No visibility",
              desc: "Leaders can't see who's where, what's done, or what's burning.",
            },
          ].map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="glass rounded-2xl p-6"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
                {i + 1}
              </div>
              <h3 className="mt-4 text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-white/5 bg-white/[0.015]">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
              What you get
            </span>
            <h2 className="mt-4 text-3xl font-bold sm:text-5xl">
              The operating system for{" "}
              <span className="gradient-text">human response</span>.
            </h2>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Brain,
                title: "Smart skill matching",
                desc: "Weighted scoring across skills, distance, and availability picks the perfect volunteer in milliseconds.",
                glow: "glow-violet",
              },
              {
                icon: Compass,
                title: "GPS exit guidance",
                desc: "Active alerts compute a personal compass direction away from the danger zone for every nearby user.",
                glow: "glow-rose",
              },
              {
                icon: Radio,
                title: "One-tap broadcasts",
                desc: "Trigger a siren and exit instructions to every volunteer in range with a single click.",
                glow: "glow-emerald",
              },
              {
                icon: Network,
                title: "Live operations console",
                desc: "Tasks, alerts, and volunteers in a single mission-control view. Filter, assign, resolve.",
              },
              {
                icon: TrendingUp,
                title: "Response analytics",
                desc: "Average response time, completion rates, skill coverage gaps — quantify what's working.",
              },
              {
                icon: Shield,
                title: "Privacy by default",
                desc: "Auth via Clerk. Geolocation only when you grant it. Acks store nothing personal.",
              },
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: i * 0.06 }}
                  className={`glass group relative overflow-hidden rounded-2xl p-6 transition-transform hover:-translate-y-1 ${f.glow ?? ""}`}
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/30 to-sky-500/20 text-violet-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {f.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Emergency mode highlight */}
      <section
        id="emergency"
        className="relative overflow-hidden border-t border-white/5"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_50%,rgba(244,63,94,0.18),transparent_70%)]" />
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div className="relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="glass-strong rounded-3xl p-8 glow-rose"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="absolute inset-0 rounded-xl bg-rose-500/40 animate-pulse-ring" />
                  <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500">
                    <Siren className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-rose-300">
                    Active emergency · critical
                  </div>
                  <div className="text-xl font-bold">Crowd surge — Gate B</div>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Sudden density build-up at south entrance. Stewards converging
                from the north plaza.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white/5 p-4">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                    <Compass className="h-3.5 w-3.5" /> Move toward
                  </div>
                  <div className="mt-1 text-3xl font-bold gradient-text">
                    NW
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 p-4">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" /> Distance
                  </div>
                  <div className="mt-1 text-3xl font-bold">320m</div>
                </div>
              </div>
              <ol className="mt-5 space-y-2 text-sm">
                {[
                  "Walk briskly — do not run",
                  "Follow the green exit lights",
                  "Regroup at meeting point Alpha",
                ].map((s, i) => (
                  <li
                    key={i}
                    className="flex gap-3 rounded-lg bg-white/[0.04] px-3 py-2"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-bold text-emerald-300">
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
            </motion.div>
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-rose-300">
              Emergency mode
            </span>
            <h2 className="mt-4 text-3xl font-bold sm:text-5xl">
              When seconds matter,{" "}
              <span className="gradient-text">Aegis points the way out</span>.
            </h2>
            <p className="mt-5 text-lg text-muted-foreground">
              Trigger a broadcast and every Aegis-connected device in the zone
              wails a siren, computes a personalised compass exit direction
              from their GPS coordinates, and walks them through a clear list
              of safety steps. Acknowledge once you're safe.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                "Live siren via Web Audio — no app install required.",
                "Per-user bearing computed from each phone's coordinates.",
                "Cached on device so it still appears if the network drops.",
                "Resolves cleanly across the entire fleet from the admin console.",
              ].map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </div>
                  <span className="text-muted-foreground">{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
            How it works
          </span>
          <h2 className="mt-4 text-3xl font-bold sm:text-5xl">
            From sign-up to{" "}
            <span className="gradient-text">first save</span> in minutes.
          </h2>
        </div>
        <div className="relative mt-16 grid gap-6 md:grid-cols-4">
          <div className="absolute left-[8%] right-[8%] top-6 hidden h-px bg-gradient-to-r from-transparent via-violet-500/40 to-transparent md:block" />
          {[
            {
              step: "01",
              title: "Sign up & profile",
              desc: "Add your skills, availability, and (optionally) location.",
            },
            {
              step: "02",
              title: "Get matched",
              desc: "Tasks come to the best-fit volunteer automatically.",
            },
            {
              step: "03",
              title: "Coordinate",
              desc: "Update task status; admins see live progress.",
            },
            {
              step: "04",
              title: "Stay safe",
              desc: "Receive sirens with GPS exit directions if needed.",
            },
          ].map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="glass relative rounded-2xl p-6"
            >
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-sky-500 text-sm font-bold text-white shadow-lg shadow-violet-500/30">
                {s.step}
              </div>
              <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Use cases */}
      <section
        id="use-cases"
        className="border-t border-white/5 bg-white/[0.015]"
      >
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
              Built for
            </span>
            <h2 className="mt-4 text-3xl font-bold sm:text-5xl">
              Anywhere humans help humans.
            </h2>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Heart,
                title: "NGOs",
                desc: "Field coordinators, rapid deployment volunteers.",
              },
              {
                icon: Users,
                title: "Universities",
                desc: "Campus orientation, club events, student safety.",
              },
              {
                icon: Hospital,
                title: "Hospitality",
                desc: "Festivals, conferences, large venues.",
              },
              {
                icon: Siren,
                title: "Disaster response",
                desc: "Search & rescue, supply lines, evacuation.",
              },
            ].map((u, i) => {
              const Icon = u.icon;
              return (
                <motion.div
                  key={u.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.06 }}
                  className="glass group rounded-2xl p-6 transition-all hover:-translate-y-1 hover:bg-white/[0.06]"
                >
                  <Icon className="h-7 w-7 text-violet-300 transition-colors group-hover:text-emerald-300" />
                  <h3 className="mt-4 text-lg font-semibold">{u.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {u.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-4 py-24 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="glass-strong relative overflow-hidden rounded-3xl p-10 text-center sm:p-16 glow-violet"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,rgba(124,58,237,0.25),transparent_70%)]" />
          <div className="relative">
            <h2 className="text-3xl font-bold sm:text-5xl">
              Ready when{" "}
              <span className="gradient-text">your next emergency</span> isn't.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
              Spin up your volunteer ops in 60 seconds. No credit card. No
              setup call.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Button
                asChild
                size="lg"
                className="gap-2 bg-gradient-to-r from-violet-500 via-sky-500 to-emerald-500 text-white shadow-lg shadow-violet-500/30"
                data-testid="button-cta-sign-up"
              >
                <Link href="/sign-up">
                  Create free account
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/15 bg-white/5"
                data-testid="button-cta-sign-in"
              >
                <Link href="/sign-in">I have an account</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </section>

      <footer className="border-t border-white/5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <Logo />
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Aegis Operations. Built for the
            moments that matter most.
          </p>
        </div>
      </footer>
    </div>
  );
}
