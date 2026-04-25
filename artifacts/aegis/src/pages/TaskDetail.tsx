import { Link, useRoute } from "wouter";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Compass,
  Loader2,
  MapPin,
  Sparkles,
  Trophy,
  UserCheck,
} from "lucide-react";
import {
  useGetTask,
  useGetTaskMatches,
  useAssignTask,
  useGetMyProfile,
  getGetTaskMatchesQueryKey,
  getGetTaskQueryKey,
  getListTasksQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const priorityColors: Record<string, string> = {
  low: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  medium: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  high: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  critical: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
        <span>{label}</span>
        <span className="font-bold text-foreground">{value}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, value)}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full bg-gradient-to-r from-violet-500 via-sky-500 to-emerald-500"
        />
      </div>
    </div>
  );
}

export default function TaskDetail() {
  const [, params] = useRoute("/app/tasks/:id");
  const id = params?.id ?? "";
  const queryClient = useQueryClient();
  const { data: profile } = useGetMyProfile();
  const isAdmin = profile?.role === "admin";

  const { data: task, isLoading, error } = useGetTask(id, {
    query: { enabled: !!id, queryKey: getGetTaskQueryKey(id), retry: 1 },
  });
  const { data: matches } = useGetTaskMatches(id, {
    query: {
      enabled: !!id && isAdmin && !!task,
      queryKey: getGetTaskMatchesQueryKey(id),
    },
  });
  const assign = useAssignTask();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="mx-auto w-full max-w-xl space-y-4 p-6 sm:p-10">
        <Link
          href="/app"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to dashboard
        </Link>
        <div className="glass-strong rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-xl font-semibold">Task not available</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            This task was either resolved, removed, or you don't have access. It
            may have been completed while you were viewing the list.
          </p>
          <Button asChild className="mt-5 bg-gradient-to-r from-violet-500 to-sky-500 text-white">
            <Link href="/app/tasks">See open tasks</Link>
          </Button>
        </div>
      </div>
    );
  }

  function handleAssign(volunteerId: string, name: string) {
    assign.mutate(
      { id, data: { volunteerId } },
      {
        onSuccess: () => {
          toast.success(`Assigned to ${name}`);
          queryClient.invalidateQueries({ queryKey: getGetTaskQueryKey(id) });
          queryClient.invalidateQueries({
            queryKey: getGetTaskMatchesQueryKey(id),
          });
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
        },
        onError: () => toast.error("Could not assign"),
      },
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-8">
      <Link
        href="/app"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to dashboard
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong rounded-3xl p-6 sm:p-8"
      >
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className={priorityColors[task.priority] ?? ""}>
            {task.priority}
          </Badge>
          <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {task.status.replace("_", " ")}
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold sm:text-4xl">{task.title}</h1>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          {task.description}
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {task.location && (
            <div className="glass rounded-xl p-3">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" /> Location
              </div>
              <div className="mt-1 font-semibold">{task.location}</div>
            </div>
          )}
          {task.assignee && (
            <div className="glass rounded-xl p-3">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                <UserCheck className="h-3.5 w-3.5" /> Assignee
              </div>
              <div className="mt-1 font-semibold">{task.assignee.name}</div>
            </div>
          )}
          <div className="glass rounded-xl p-3">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
              <Clock className="h-3.5 w-3.5" /> Created
            </div>
            <div className="mt-1 font-semibold">
              {new Date(task.createdAt).toLocaleString()}
            </div>
          </div>
        </div>
        {task.skills && task.skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {task.skills.map((s) => (
              <span
                key={s}
                className="rounded-md bg-violet-500/10 px-2 py-1 text-xs text-violet-200"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </motion.div>

      {isAdmin && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              <span className="gradient-text">Smart matches</span>
            </h2>
            <Sparkles className="h-4 w-4 text-violet-300" />
          </div>
          {!matches ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : matches.length === 0 ? (
            <div className="glass rounded-2xl p-10 text-center text-sm text-muted-foreground">
              No volunteers yet — invite some to start matching.
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {matches.map((m, i) => {
                const isBest = i === 0;
                return (
                  <motion.div
                    key={m.volunteer.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className={`glass relative rounded-2xl p-5 ${
                      isBest ? "neon-border glow-violet" : ""
                    }`}
                    data-testid={`card-match-${m.volunteer.id}`}
                  >
                    {isBest && (
                      <div className="absolute -top-3 left-5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-500 to-sky-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg shadow-violet-500/40">
                        <Trophy className="h-3 w-3" /> Best match
                      </div>
                    )}
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-sky-500 text-lg font-bold text-white">
                        {m.volunteer.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <div className="truncate text-lg font-semibold">
                            {m.volunteer.name}
                          </div>
                          <div
                            className={`text-2xl font-bold ${isBest ? "gradient-text" : "text-foreground"}`}
                          >
                            {m.score}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {m.volunteer.city ?? "Location not set"} · {m.volunteer.availability}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <ScoreBar label="Skill" value={m.skillScore} />
                      <ScoreBar label="Location" value={m.locationScore} />
                      <ScoreBar label="Available" value={m.availabilityScore} />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {m.matchingSkills && m.matchingSkills.length > 0 ? (
                          m.matchingSkills.map((s) => (
                            <span
                              key={s}
                              className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-300"
                            >
                              {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-muted-foreground">
                            No exact skill matches
                          </span>
                        )}
                        {m.distanceKm != null && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-muted-foreground">
                            <Compass className="h-3 w-3" />
                            {m.distanceKm < 1
                              ? `${Math.round(m.distanceKm * 1000)} m`
                              : `${m.distanceKm.toFixed(1)} km`}
                          </span>
                        )}
                      </div>
                      <Button
                        size="sm"
                        onClick={() =>
                          handleAssign(m.volunteer.id, m.volunteer.name)
                        }
                        disabled={
                          assign.isPending ||
                          task.assignedTo === m.volunteer.id
                        }
                        className={
                          isBest
                            ? "bg-gradient-to-r from-violet-500 to-sky-500 text-white"
                            : ""
                        }
                        variant={isBest ? "default" : "outline"}
                        data-testid={`button-assign-${m.volunteer.id}`}
                      >
                        {task.assignedTo === m.volunteer.id ? (
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Assigned
                          </span>
                        ) : (
                          "Assign"
                        )}
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
