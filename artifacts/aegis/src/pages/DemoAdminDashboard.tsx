import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { toast } from "sonner";
import {
  Activity,
  CheckCircle2,
  MapPin,
  Plus,
  ShieldCheck,
  Siren,
  Sparkles,
  Target,
  Users,
  X,
  Zap,
} from "lucide-react";
import { DemoBanner } from "@/components/DemoBanner";
import { Siren3D } from "@/components/Siren3D";
import {
  DEMO_TASKS,
  DEMO_VOLUNTEERS,
  DEMO_ACTIVITY,
  DEMO_STATS,
  setDemoMode,
  type DemoTask,
  type DemoVolunteer,
  type DemoActivity,
} from "@/lib/demoData";
import { AnimatedCounter } from "@/components/AnimatedCounter";

const priorityColors: Record<string, string> = {
  low: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  medium: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  high: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  critical: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

const statusColors: Record<string, string> = {
  open: "bg-slate-500/15 text-slate-300",
  assigned: "bg-violet-500/15 text-violet-300",
  in_progress: "bg-sky-500/15 text-sky-300",
  completed: "bg-emerald-500/15 text-emerald-300",
};

export default function DemoAdminDashboard() {
  const [, setLocation] = useLocation();
  const [tasks, setTasks] = useState<DemoTask[]>(DEMO_TASKS);
  const [volunteers] = useState<DemoVolunteer[]>(DEMO_VOLUNTEERS);
  const [activity, setActivity] = useState<DemoActivity[]>(DEMO_ACTIVITY);
  const [emergency, setEmergency] = useState(false);
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);
  const [openVolunteerId, setOpenVolunteerId] = useState<string | null>(null);

  useEffect(() => {
    setDemoMode("admin");
    document.title = "Operator demo · Aegis";
  }, []);

  const stats = useMemo(() => {
    return {
      ...DEMO_STATS,
      openTasks: tasks.filter((t) => t.status === "open").length,
    };
  }, [tasks]);

  const openTask = openTaskId ? tasks.find((t) => t.id === openTaskId) : null;
  const openVolunteer = openVolunteerId
    ? volunteers.find((v) => v.id === openVolunteerId)
    : null;

  function autoAssign(taskId: string) {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const candidate = volunteers.find(
      (v) => v.availability === "available" && v.skills.some((s) => task.skills.includes(s)),
    );
    const chosen = candidate ?? volunteers[0];
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, status: "assigned", assignee: { id: chosen.id, name: chosen.name } }
          : t,
      ),
    );
    setActivity((prev) => [
      {
        id: `a-${Date.now()}`,
        message: `Auto-matched ${chosen.name} ↔ ${task.title}`,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    toast.success(`Matched ${chosen.name}`);
  }

  function broadcast() {
    setEmergency(true);
    setActivity((prev) => [
      {
        id: `a-${Date.now()}`,
        message: "Emergency siren broadcast started by demo operator",
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    toast.error("Demo siren broadcast", {
      description: "All volunteers in the zone would receive GPS exit guidance.",
    });
  }

  function resolve() {
    setEmergency(false);
    setActivity((prev) => [
      {
        id: `a-${Date.now()}`,
        message: "Emergency resolved — all clear acknowledged",
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    toast.success("Resolved");
  }

  return (
    <div className="min-h-[100dvh]">
      <DemoBanner role="admin" />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8">
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-sky-500/20 via-violet-500/10 to-emerald-500/15" />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-200">
                <ShieldCheck className="h-3.5 w-3.5" /> Operator console
              </div>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                Live ops, sample data
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Try auto-match and emergency broadcast — nothing leaves this browser.
              </p>
            </div>
            <div className="flex gap-2">
              {!emergency ? (
                <button
                  onClick={broadcast}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 hover:bg-rose-400"
                  data-testid="demo-broadcast"
                >
                  <Siren className="h-4 w-4" /> Trigger demo siren
                </button>
              ) : (
                <button
                  onClick={resolve}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-950 hover:bg-emerald-400"
                  data-testid="demo-resolve"
                >
                  <CheckCircle2 className="h-4 w-4" /> Resolve
                </button>
              )}
              <button
                onClick={() => setLocation("/sign-up")}
                className="rounded-xl bg-white text-slate-900 px-4 py-2 text-sm font-semibold hover:bg-white/90"
                data-testid="button-demo-upgrade"
              >
                Sign up free
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-4">
            {[
              { label: "Volunteers", value: stats.volunteersConnected, Icon: Users, color: "text-violet-300" },
              { label: "Open tasks", value: stats.openTasks, Icon: Target, color: "text-sky-300" },
              { label: "Matched", value: stats.matchedToday, Icon: Sparkles, color: "text-emerald-300" },
              { label: "Avg match", value: stats.avgMatchScore, Icon: Zap, color: "text-amber-300" },
            ].map((s) => {
              const Icon = s.Icon;
              return (
                <div key={s.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Icon className={`h-3.5 w-3.5 ${s.color}`} /> {s.label}
                  </div>
                  <div className="mt-1 text-2xl font-bold">
                    <AnimatedCounter value={typeof s.value === "number" ? s.value : 0} />
                    {typeof s.value !== "number" && s.value}
                    {s.label === "Avg match" ? "%" : ""}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Emergency demo overlay (in-page, with 3D siren) */}
        <AnimatePresence>
          {emergency && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="mt-6 glass relative overflow-hidden rounded-3xl border-rose-500/40 p-6 sm:p-8"
              data-testid="demo-emergency-card"
            >
              <div className="absolute inset-0 -z-10 bg-gradient-to-br from-rose-500/30 via-rose-500/10 to-transparent" />
              <div className="flex flex-wrap items-center gap-6">
                <Siren3D size={150} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold uppercase tracking-[0.18em] text-rose-300">
                    Active emergency · demo
                  </div>
                  <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
                    Smoke reported — Block C corridor
                  </h2>
                  <p className="mt-1 text-sm text-rose-100/90">
                    GPS-aware exit instructions are being pushed to volunteers in the zone.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full border border-rose-400/30 bg-rose-500/10 px-2.5 py-1 text-rose-200">
                      247 receiving · avg 4.1m response
                    </span>
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-200">
                      83 acknowledged safe
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Tasks */}
          <div className="lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">All tasks</h2>
              <span className="text-xs text-muted-foreground">
                Click a task for details
              </span>
            </div>
            <div className="space-y-3">
              {tasks.map((task, i) => (
                <motion.button
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => setOpenTaskId(task.id)}
                  className="glass w-full rounded-2xl p-4 text-left hover:border-white/20"
                  data-testid={`demo-row-task-${task.id}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap gap-1.5">
                        <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${priorityColors[task.priority]}`}>
                          {task.priority}
                        </span>
                        <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusColors[task.status]}`}>
                          {task.status.replace("_", " ")}
                        </span>
                      </div>
                      <div className="mt-2 text-base font-semibold hover:text-violet-300">
                        {task.title}
                      </div>
                      <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                        {task.description}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                        {task.assignee && <span>Assignee: {task.assignee.name}</span>}
                        {task.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {task.location}
                          </span>
                        )}
                      </div>
                    </div>
                    {task.status === "open" && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          autoAssign(task.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            e.stopPropagation();
                            autoAssign(task.id);
                          }
                        }}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold hover:bg-white/10"
                        data-testid={`demo-auto-assign-${task.id}`}
                      >
                        <Sparkles className="h-3.5 w-3.5 text-violet-300" /> Auto-assign
                      </span>
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="glass rounded-2xl p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Activity className="h-4 w-4 text-violet-300" /> Recent activity
              </div>
              <ol className="scrollbar-thin max-h-80 space-y-2 overflow-y-auto pr-2">
                {activity.map((a) => (
                  <li key={a.id} className="flex gap-2 text-xs">
                    <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                    <div className="flex-1">
                      <div className="text-foreground">{a.message}</div>
                      <div className="text-muted-foreground">
                        {new Date(a.createdAt).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="glass rounded-2xl p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Users className="h-4 w-4 text-emerald-300" /> Volunteers ({volunteers.length})
              </div>
              <div className="scrollbar-thin max-h-80 space-y-2 overflow-y-auto pr-2">
                {volunteers.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setOpenVolunteerId(v.id)}
                    className="flex w-full items-center gap-2 rounded-lg bg-white/[0.04] px-2 py-1.5 text-left text-xs hover:bg-white/[0.08]"
                    data-testid={`demo-row-volunteer-${v.id}`}
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-sky-500 text-[10px] font-bold text-white">
                      {v.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">{v.name}</div>
                      <div className="truncate text-muted-foreground">
                        {v.skills.slice(0, 3).join(" · ")}
                      </div>
                    </div>
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        v.availability === "available"
                          ? "bg-emerald-400"
                          : v.availability === "busy"
                            ? "bg-amber-400"
                            : "bg-slate-400"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Task detail drawer */}
      <AnimatePresence>
        {openTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-6"
            onClick={() => setOpenTaskId(null)}
            data-testid="demo-task-drawer"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong relative w-full max-w-2xl overflow-hidden rounded-t-3xl sm:rounded-3xl"
            >
              <div className="border-b border-white/10 bg-gradient-to-br from-violet-500/15 to-transparent p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${priorityColors[openTask.priority]}`}>
                        {openTask.priority}
                      </span>
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusColors[openTask.status]}`}>
                        {openTask.status.replace("_", " ")}
                      </span>
                    </div>
                    <h3 className="mt-2 text-xl font-bold">{openTask.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{openTask.description}</p>
                  </div>
                  <button
                    onClick={() => setOpenTaskId(null)}
                    className="rounded-md border border-white/10 p-1.5 text-muted-foreground hover:bg-white/5 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="grid gap-4 p-6 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Location</div>
                  <div className="mt-1 flex items-center gap-1.5 text-sm">
                    <MapPin className="h-3.5 w-3.5 text-violet-300" /> {openTask.location}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {openTask.lat.toFixed(4)}, {openTask.lng.toFixed(4)}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Assignee</div>
                  <div className="mt-1 text-sm">
                    {openTask.assignee?.name ?? "Unassigned"}
                  </div>
                </div>
                <div className="sm:col-span-2 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Required skills</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {openTask.skills.map((s) => (
                      <span key={s} className="rounded-md bg-violet-500/15 px-2 py-0.5 text-xs text-violet-200">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                {openTask.matchScore != null && (
                  <div className="sm:col-span-2 rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Top match score</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-300">{openTask.matchScore}%</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      Skills 50 · Location 30 · Availability 20
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Volunteer detail drawer */}
      <AnimatePresence>
        {openVolunteer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-6"
            onClick={() => setOpenVolunteerId(null)}
            data-testid="demo-volunteer-drawer"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong relative w-full max-w-md overflow-hidden rounded-t-3xl sm:rounded-3xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/10 bg-gradient-to-br from-emerald-500/15 to-transparent p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-sky-500 text-base font-bold text-white">
                    {openVolunteer.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-lg font-bold">{openVolunteer.name}</div>
                    <div className="text-xs text-muted-foreground">{openVolunteer.city}</div>
                  </div>
                </div>
                <button
                  onClick={() => setOpenVolunteerId(null)}
                  className="rounded-md border border-white/10 p-1.5 text-muted-foreground hover:bg-white/5 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-3 p-6">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Skills</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {openVolunteer.skills.map((s) => (
                      <span key={s} className="rounded-md bg-violet-500/15 px-2 py-0.5 text-xs text-violet-200">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Status</div>
                    <div className="mt-1 text-sm capitalize">
                      {openVolunteer.availability}
                    </div>
                  </div>
                  {openVolunteer.matchScore != null && (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Top match</div>
                      <div className="mt-1 text-sm font-bold text-emerald-300">
                        {openVolunteer.matchScore}%
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
