import { motion } from "framer-motion";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  PlayCircle,
  Siren,
  Sparkles,
  Target,
} from "lucide-react";
import {
  bearingDeg,
  compassFromBearing,
  distanceKm,
  formatDistance,
  mapsUrl,
} from "@/lib/geoMath";
import {
  useListMyTasks,
  useUpdateTaskStatus,
  useGetMyProfile,
  useListActiveAlerts,
  useUpdateMyProfile,
  getListMyTasksQueryKey,
  getGetMyProfileQueryKey,
  getListActiveAlertsQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useEffect, useRef } from "react";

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

export default function VolunteerDashboard() {
  const { data: profile } = useGetMyProfile();
  const { data: tasks, isLoading: tasksLoading } = useListMyTasks();
  const { data: activeAlerts } = useListActiveAlerts(undefined, {
    query: { queryKey: getListActiveAlertsQueryKey(undefined) },
  });
  const updateStatus = useUpdateTaskStatus();
  const updateProfile = useUpdateMyProfile();
  const queryClient = useQueryClient();
  const geo = useGeolocation(true);
  const persistedRef = useRef(false);

  // Persist GPS to profile once permission granted (idempotent for session)
  useEffect(() => {
    if (
      geo.status === "ready" &&
      !persistedRef.current &&
      profile &&
      (profile.lat !== geo.lat || profile.lng !== geo.lng)
    ) {
      persistedRef.current = true;
      updateProfile.mutate(
        { data: { lat: geo.lat, lng: geo.lng } },
        {
          onSuccess: () =>
            queryClient.invalidateQueries({
              queryKey: getGetMyProfileQueryKey(),
            }),
        },
      );
    }
  }, [geo, profile, queryClient, updateProfile]);

  const stats = {
    assigned: tasks?.filter((t) => t.status === "assigned").length ?? 0,
    inProgress: tasks?.filter((t) => t.status === "in_progress").length ?? 0,
    completed: tasks?.filter((t) => t.status === "completed").length ?? 0,
  };

  function handleStatusChange(
    id: string,
    status: "in_progress" | "completed",
  ) {
    updateStatus.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          toast.success(
            status === "completed"
              ? "Task marked completed. Thank you!"
              : "Task in progress.",
          );
          queryClient.invalidateQueries({ queryKey: getListMyTasksQueryKey() });
        },
        onError: () => toast.error("Couldn't update task status."),
      },
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-4 sm:p-8">
      {/* Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString(undefined, {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          </p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
            Welcome back,{" "}
            <span className="gradient-text">
              {(profile?.name ?? "volunteer").split(" ")[0]}
            </span>
          </h1>
          <p className="mt-1 text-muted-foreground">
            Your assignments and live alerts at a glance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
              profile?.availability === "available"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : profile?.availability === "busy"
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                  : "border-slate-500/30 bg-slate-500/10 text-slate-300"
            }`}
            data-testid="status-availability"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {profile?.availability ?? "available"}
          </span>
        </div>
      </div>

      {/* GPS prompt */}
      {geo.status === "denied" && (
        <div className="glass rounded-2xl border-amber-500/30 p-4">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div className="flex-1">
              <div className="font-semibold">Location access needed</div>
              <p className="mt-1 text-sm text-muted-foreground">
                We use your GPS only to compute exit directions during emergencies
                and to suggest nearby tasks. {geo.message}
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={geo.request}
              data-testid="button-grant-location"
            >
              Grant access
            </Button>
          </div>
        </div>
      )}

      {/* Active alerts banner */}
      {activeAlerts && activeAlerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl border-rose-500/40 p-5 glow-rose"
        >
          <div className="flex items-start gap-3">
            <div className="relative">
              <div className="absolute inset-0 animate-pulse-ring rounded-lg bg-rose-500/40" />
              <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-rose-500">
                <Siren className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <div className="text-xs font-bold uppercase tracking-wider text-rose-300">
                Live emergency · scroll up to acknowledge
              </div>
              <div className="text-lg font-bold">{activeAlerts[0]?.title}</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Assigned", value: stats.assigned, Icon: Target, color: "text-violet-300" },
          { label: "In progress", value: stats.inProgress, Icon: Activity, color: "text-sky-300" },
          { label: "Completed", value: stats.completed, Icon: CheckCircle2, color: "text-emerald-300" },
        ].map(({ label, value, Icon, color }) => (
          <div key={label} className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">
                {label}
              </span>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <div className="mt-2 text-3xl font-bold">{value}</div>
          </div>
        ))}
      </div>

      {/* My tasks */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">My tasks</h2>
          <Sparkles className="h-4 w-4 text-violet-300" />
        </div>
        {tasksLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : !tasks || tasks.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-violet-300" />
            <p className="mt-3 font-semibold">No assignments yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              When an admin assigns or auto-matches a task, it'll show up here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {tasks.map((task, i) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass group flex flex-col rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
                data-testid={`card-task-${task.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge
                      variant="outline"
                      className={priorityColors[task.priority] ?? ""}
                    >
                      {task.priority}
                    </Badge>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusColors[task.status] ?? ""}`}
                    >
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                  <Link
                    href={`/app/tasks/${task.id}`}
                    className="text-xs text-muted-foreground hover:text-white"
                    data-testid={`link-task-detail-${task.id}`}
                  >
                    Details
                  </Link>
                </div>
                <h3 className="mt-3 text-lg font-semibold">{task.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {task.description}
                </p>
                {task.location && (
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    {task.location}
                  </div>
                )}
                {task.lat != null &&
                  task.lng != null &&
                  geo.status === "ready" &&
                  (() => {
                    const dist = distanceKm(
                      geo.lat,
                      geo.lng,
                      task.lat,
                      task.lng,
                    );
                    const bearing = bearingDeg(
                      geo.lat,
                      geo.lng,
                      task.lat,
                      task.lng,
                    );
                    const compass = compassFromBearing(bearing);
                    return (
                      <div
                        className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-violet-400/20 bg-violet-500/[0.06] px-3 py-2"
                        data-testid={`nav-${task.id}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="relative flex h-9 w-9 items-center justify-center rounded-full border border-violet-400/30 bg-violet-500/10">
                            <Navigation
                              className="h-4 w-4 text-violet-300"
                              style={{
                                transform: `rotate(${bearing}deg)`,
                                transition: "transform 0.4s ease",
                              }}
                            />
                          </div>
                          <div className="leading-tight">
                            <div className="text-xs font-semibold text-white">
                              Head <span className="text-violet-300">{compass}</span>
                              <span className="ml-1 text-muted-foreground">
                                · {formatDistance(dist)}
                              </span>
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
                          data-testid={`button-open-maps-${task.id}`}
                        >
                          Maps <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    );
                  })()}
                {task.lat != null &&
                  task.lng != null &&
                  geo.status !== "ready" && (
                    <button
                      onClick={geo.request}
                      className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-muted-foreground hover:border-violet-400/40 hover:text-white"
                      data-testid={`button-enable-nav-${task.id}`}
                    >
                      <Compass className="h-3.5 w-3.5" /> Enable GPS navigation
                    </button>
                  )}
                {task.skills && task.skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {task.skills.slice(0, 4).map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-muted-foreground"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
                <div className="mt-auto flex gap-2 pt-4">
                  {task.status === "assigned" && (
                    <Button
                      size="sm"
                      className="flex-1 gap-1.5 bg-sky-500/20 text-sky-200 hover:bg-sky-500/30"
                      onClick={() => handleStatusChange(task.id, "in_progress")}
                      disabled={updateStatus.isPending}
                      data-testid={`button-start-${task.id}`}
                    >
                      <PlayCircle className="h-4 w-4" /> Start
                    </Button>
                  )}
                  {(task.status === "in_progress" ||
                    task.status === "assigned") && (
                    <Button
                      size="sm"
                      className="flex-1 gap-1.5 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30"
                      onClick={() => handleStatusChange(task.id, "completed")}
                      disabled={updateStatus.isPending}
                      data-testid={`button-complete-${task.id}`}
                    >
                      <CheckCircle2 className="h-4 w-4" /> Complete
                    </Button>
                  )}
                  {task.status === "completed" && (
                    <div className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-emerald-500/10 py-1.5 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Done
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <div className="glass flex items-center justify-between rounded-2xl p-4">
        <div className="flex items-center gap-3">
          <Clock className="h-5 w-5 text-violet-300" />
          <div>
            <div className="text-sm font-semibold">
              Want to take on more responsibility?
            </div>
            <p className="text-xs text-muted-foreground">
              Switch to admin mode to dispatch tasks and broadcast emergencies.
            </p>
          </div>
        </div>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="gap-1.5"
          data-testid="link-go-profile"
        >
          <Link href="/app/profile">
            Profile <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
