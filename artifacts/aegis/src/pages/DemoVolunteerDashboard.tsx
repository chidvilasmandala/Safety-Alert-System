import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { toast } from "sonner";
import {
  Activity,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  MapPin,
  Navigation,
  PlayCircle,
  Sparkles,
  Target,
} from "lucide-react";
import { DemoBanner } from "@/components/DemoBanner";
import {
  DEMO_TASKS,
  DEMO_USER_LOCATION,
  DEMO_PROFILE_VOLUNTEER,
  setDemoMode,
  type DemoTask,
} from "@/lib/demoData";
import {
  bearingDeg,
  compassFromBearing,
  distanceKm,
  formatDistance,
  mapsUrl,
} from "@/lib/geoMath";

const priorityColors: Record<string, string> = {
  low: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  medium: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  high: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  critical: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export default function DemoVolunteerDashboard() {
  const [, setLocation] = useLocation();
  const [tasks, setTasks] = useState<DemoTask[]>(DEMO_TASKS);

  useEffect(() => {
    setDemoMode("volunteer");
    document.title = "Volunteer demo · Aegis";
  }, []);

  const myAssigned = useMemo(
    () =>
      tasks.filter(
        (t) =>
          t.assignee?.id === "demo-vol-1" ||
          t.status === "assigned" ||
          t.status === "in_progress",
      ),
    [tasks],
  );
  const openMatches = useMemo(
    () => tasks.filter((t) => t.status === "open"),
    [tasks],
  );
  const completed = useMemo(
    () => tasks.filter((t) => t.status === "completed"),
    [tasks],
  );

  function update(id: string, status: DemoTask["status"]) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status } : t)),
    );
    toast.success(
      status === "completed"
        ? "Marked complete — great work!"
        : status === "in_progress"
          ? "Status updated to in progress"
          : "Updated",
    );
  }

  function accept(id: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: "assigned",
              assignee: { id: "demo-me-vol", name: "Demo Volunteer" },
            }
          : t,
      ),
    );
    toast.success("You're matched! Open it from My tasks.");
  }

  return (
    <div className="min-h-[100dvh]">
      <DemoBanner role="volunteer" />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero strip */}
        <div className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8">
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-violet-500/20 via-sky-500/10 to-emerald-500/15" />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-200">
                Volunteer console
              </div>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                Hi {DEMO_PROFILE_VOLUNTEER.name.split(" ")[0]}, ready to help?
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {myAssigned.length} active · {openMatches.length} open matches near
                you · {completed.length} completed today
              </p>
            </div>
            <button
              onClick={() => setLocation("/sign-up")}
              className="rounded-xl bg-white text-slate-900 px-4 py-2 text-sm font-semibold hover:bg-white/90"
              data-testid="button-demo-upgrade"
            >
              Sign up to use for real
            </button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-4">
            {[
              { label: "My tasks", value: myAssigned.length, Icon: Target, color: "text-violet-300" },
              { label: "Open matches", value: openMatches.length, Icon: Sparkles, color: "text-sky-300" },
              { label: "Completed", value: completed.length, Icon: CheckCircle2, color: "text-emerald-300" },
              { label: "Avg match", value: "94%", Icon: Activity, color: "text-amber-300" },
            ].map((s) => {
              const Icon = s.Icon;
              return (
                <div key={s.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Icon className={`h-3.5 w-3.5 ${s.color}`} /> {s.label}
                  </div>
                  <div className="mt-1 text-2xl font-bold">{s.value}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* My tasks */}
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">My tasks</h2>
            <span className="text-xs text-muted-foreground">
              Distance shown from {DEMO_PROFILE_VOLUNTEER.city}
            </span>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {myAssigned.length === 0 && (
              <div className="glass col-span-full rounded-2xl p-6 text-center text-sm text-muted-foreground">
                Nothing assigned yet — accept a match below to get started.
              </div>
            )}
            {myAssigned.map((task) => {
              const dist = distanceKm(
                DEMO_USER_LOCATION.lat,
                DEMO_USER_LOCATION.lng,
                task.lat,
                task.lng,
              );
              const bearing = bearingDeg(
                DEMO_USER_LOCATION.lat,
                DEMO_USER_LOCATION.lng,
                task.lat,
                task.lng,
              );
              const compass = compassFromBearing(bearing);
              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass relative overflow-hidden rounded-2xl p-5"
                  data-testid={`demo-task-${task.id}`}
                >
                  <div className="flex flex-wrap gap-1.5">
                    <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${priorityColors[task.priority]}`}>
                      {task.priority}
                    </span>
                    <span className="rounded-md bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold">{task.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {task.description}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" /> {task.location}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-violet-400/20 bg-violet-500/[0.06] px-3 py-2">
                    <div className="flex items-center gap-2.5">
                      <div className="relative flex h-9 w-9 items-center justify-center rounded-full border border-violet-400/30 bg-violet-500/10">
                        <Navigation
                          className="h-4 w-4 text-violet-300"
                          style={{ transform: `rotate(${bearing}deg)`, transition: "transform 0.4s ease" }}
                        />
                      </div>
                      <div className="leading-tight">
                        <div className="text-xs font-semibold">
                          Head <span className="text-violet-300">{compass}</span>
                          <span className="ml-1 text-muted-foreground">· {formatDistance(dist)}</span>
                        </div>
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          {Math.round(bearing)}° to dispatch point
                        </div>
                      </div>
                    </div>
                    <a
                      href={mapsUrl(task.lat, task.lng, task.title)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-white/10 hover:text-white"
                    >
                      Maps <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {task.status === "assigned" && (
                      <button
                        onClick={() => update(task.id, "in_progress")}
                        className="inline-flex items-center gap-1.5 rounded-md bg-sky-500/20 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/30"
                      >
                        <PlayCircle className="h-3.5 w-3.5" /> Start
                      </button>
                    )}
                    {task.status === "in_progress" && (
                      <button
                        onClick={() => update(task.id, "completed")}
                        className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Mark complete
                      </button>
                    )}
                    <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Clock className="h-3 w-3" /> {new Date(task.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Open matches */}
        <div className="mt-10">
          <div className="mb-3 flex items-center gap-2">
            <Compass className="h-4 w-4 text-violet-300" />
            <h2 className="text-lg font-semibold">Open matches near you</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {openMatches.map((task) => {
              const dist = distanceKm(
                DEMO_USER_LOCATION.lat,
                DEMO_USER_LOCATION.lng,
                task.lat,
                task.lng,
              );
              return (
                <div key={task.id} className="glass rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${priorityColors[task.priority]}`}>
                      {task.priority}
                    </span>
                    {task.matchScore != null && (
                      <span className="text-xs font-bold text-emerald-300">
                        {task.matchScore}% match
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-sm font-semibold">{task.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {task.description}
                  </p>
                  <div className="mt-2 text-[11px] text-muted-foreground">
                    {task.location} · {formatDistance(dist)}
                  </div>
                  <button
                    onClick={() => accept(task.id)}
                    className="mt-3 w-full rounded-md bg-gradient-to-r from-violet-500 to-sky-500 px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/20 hover:opacity-95"
                    data-testid={`button-accept-${task.id}`}
                  >
                    Accept match
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
