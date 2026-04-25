import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Activity,
  CheckCircle2,
  Loader2,
  MapPin,
  Plus,
  Siren,
  Sparkles,
  Target,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  useListTasks,
  useCreateTask,
  useAutoAssignTask,
  useListVolunteers,
  useGetStats,
  useGetActivityFeed,
  useCreateAlert,
  useListActiveAlerts,
  useResolveAlert,
  getListTasksQueryKey,
  getGetStatsQueryKey,
  getGetActivityFeedQueryKey,
  getListActiveAlertsQueryKey,
  type CreateAlertBodyKind,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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

export default function AdminDashboard() {
  const queryClient = useQueryClient();
  const { data: stats } = useGetStats();
  const { data: tasks, isLoading: tasksLoading } = useListTasks();
  const { data: volunteers } = useListVolunteers();
  const { data: activity } = useGetActivityFeed();
  const { data: activeAlerts } = useListActiveAlerts(undefined, {
    query: { queryKey: getListActiveAlertsQueryKey(undefined) },
  });

  const createTask = useCreateTask();
  const autoAssign = useAutoAssignTask();
  const createAlert = useCreateAlert();
  const resolveAlert = useResolveAlert();

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showAlertForm, setShowAlertForm] = useState(false);

  // Task form state
  const [tTitle, setTTitle] = useState("");
  const [tDesc, setTDesc] = useState("");
  const [tSkills, setTSkills] = useState("");
  const [tPriority, setTPriority] = useState<"low" | "medium" | "high" | "critical">("medium");
  const [tLocation, setTLocation] = useState("");

  // Alert form state
  const [aTitle, setATitle] = useState("");
  const [aMessage, setAMessage] = useState("");
  const [aKind, setAKind] = useState<CreateAlertBodyKind>("evacuation");
  const [aSeverity, setASeverity] = useState<"low" | "medium" | "high" | "critical">("high");
  const [aInstructions, setAInstructions] = useState(
    "Walk briskly — do not run\nFollow exit signs\nGather at meeting point Alpha",
  );

  function submitTask() {
    if (!tTitle.trim()) {
      toast.error("Title required");
      return;
    }
    createTask.mutate(
      {
        data: {
          title: tTitle,
          description: tDesc,
          skills: tSkills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          priority: tPriority,
          location: tLocation || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Task created");
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetActivityFeedQueryKey() });
          setTTitle("");
          setTDesc("");
          setTSkills("");
          setTLocation("");
          setShowTaskForm(false);
        },
        onError: () => toast.error("Could not create task"),
      },
    );
  }

  function submitAlert() {
    if (!aTitle.trim()) {
      toast.error("Title required");
      return;
    }
    createAlert.mutate(
      {
        data: {
          title: aTitle,
          message: aMessage,
          kind: aKind,
          severity: aSeverity,
          exitInstructions: aInstructions
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
        },
      },
      {
        onSuccess: () => {
          toast.success("Alert broadcast");
          queryClient.invalidateQueries({
            queryKey: getListActiveAlertsQueryKey(undefined),
          });
          queryClient.invalidateQueries({ queryKey: getGetActivityFeedQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
          setATitle("");
          setAMessage("");
          setShowAlertForm(false);
        },
        onError: () => toast.error("Could not send alert"),
      },
    );
  }

  function handleAutoAssign(id: string) {
    autoAssign.mutate(
      { id },
      {
        onSuccess: (res) => {
          toast.success(`Auto-assigned to ${res.assignee?.name ?? "best match"}`);
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetActivityFeedQueryKey() });
        },
        onError: () => toast.error("No matching volunteer"),
      },
    );
  }

  function handleResolve(id: string) {
    resolveAlert.mutate(
      { id },
      {
        onSuccess: () => {
          toast.success("Alert resolved");
          queryClient.invalidateQueries({
            queryKey: getListActiveAlertsQueryKey(undefined),
          });
          queryClient.invalidateQueries({ queryKey: getGetActivityFeedQueryKey() });
        },
      },
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-4 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Operations console</p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
            Mission <span className="gradient-text">control</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => {
              setShowTaskForm(true);
              setShowAlertForm(false);
            }}
            className="gap-1.5 bg-gradient-to-r from-violet-500 to-sky-500 text-white"
            data-testid="button-new-task"
          >
            <Plus className="h-4 w-4" /> New task
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setShowAlertForm(true);
              setShowTaskForm(false);
            }}
            className="gap-1.5 border-rose-500/40 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20"
            data-testid="button-new-alert"
          >
            <Siren className="h-4 w-4" /> Broadcast alert
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Volunteers", value: stats?.volunteersConnected ?? 0, Icon: Users, color: "text-violet-300" },
          { label: "Tasks created", value: stats?.tasksCreated ?? 0, Icon: Target, color: "text-sky-300" },
          { label: "Tasks completed", value: stats?.tasksCompleted ?? 0, Icon: CheckCircle2, color: "text-emerald-300" },
          { label: "Active alerts", value: stats?.activeAlerts ?? 0, Icon: Siren, color: "text-rose-300" },
        ].map((s) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-2xl p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">
                {s.label}
              </span>
              <s.Icon className={`h-4 w-4 ${s.color}`} />
            </div>
            <div className="mt-2 text-3xl font-bold">
              <AnimatedCounter value={s.value} />
            </div>
          </motion.div>
        ))}
      </div>
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Avg response (min)
            </div>
            <div className="mt-1 text-3xl font-bold gradient-text">
              <AnimatedCounter
                value={stats?.avgResponseMinutes ?? 0}
                decimals={1}
              />
            </div>
          </div>
          <Zap className="h-5 w-5 text-amber-300" />
        </div>
      </div>

      {/* Active alerts */}
      {activeAlerts && activeAlerts.length > 0 && (
        <div className="glass rounded-2xl border-rose-500/40 p-5 glow-rose">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
            <Siren className="h-3.5 w-3.5" /> Active broadcasts
          </div>
          <div className="space-y-2">
            {activeAlerts.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-xl bg-rose-500/5 px-4 py-3"
              >
                <div>
                  <div className="font-semibold">{a.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {a.severity} · {a.kind}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleResolve(a.id)}
                  data-testid={`button-resolve-${a.id}`}
                >
                  Resolve
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inline forms */}
      {showTaskForm && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-2xl p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Create task</h3>
            <button
              onClick={() => setShowTaskForm(false)}
              className="text-muted-foreground hover:text-white"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label>Title</Label>
              <Input
                value={tTitle}
                onChange={(e) => setTTitle(e.target.value)}
                placeholder="Medical triage at Gate B"
                data-testid="input-task-title"
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Description</Label>
              <Textarea
                value={tDesc}
                onChange={(e) => setTDesc(e.target.value)}
                placeholder="What needs to happen, who it serves, any constraints"
                data-testid="input-task-desc"
              />
            </div>
            <div>
              <Label>Skills (comma-separated)</Label>
              <Input
                value={tSkills}
                onChange={(e) => setTSkills(e.target.value)}
                placeholder="first-aid, mandarin, logistics"
                data-testid="input-task-skills"
              />
            </div>
            <div>
              <Label>Priority</Label>
              <select
                value={tPriority}
                onChange={(e) =>
                  setTPriority(e.target.value as typeof tPriority)
                }
                className="flex h-9 w-full rounded-md border border-input bg-input px-3 text-sm"
                data-testid="select-task-priority"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <Label>Location (optional)</Label>
              <Input
                value={tLocation}
                onChange={(e) => setTLocation(e.target.value)}
                placeholder="Gate B, Stadium West"
                data-testid="input-task-location"
              />
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowTaskForm(false)}>
              Cancel
            </Button>
            <Button
              onClick={submitTask}
              disabled={createTask.isPending}
              className="bg-gradient-to-r from-violet-500 to-sky-500 text-white"
              data-testid="button-submit-task"
            >
              {createTask.isPending ? "Creating…" : "Create task"}
            </Button>
          </div>
        </motion.div>
      )}

      {showAlertForm && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-2xl border-rose-500/40 p-6 glow-rose"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-rose-200">
              Broadcast emergency alert
            </h3>
            <button
              onClick={() => setShowAlertForm(false)}
              className="text-muted-foreground hover:text-white"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label>Title</Label>
              <Input
                value={aTitle}
                onChange={(e) => setATitle(e.target.value)}
                placeholder="Crowd surge at Gate B"
                data-testid="input-alert-title"
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Message</Label>
              <Textarea
                value={aMessage}
                onChange={(e) => setAMessage(e.target.value)}
                placeholder="Sudden density spike at south entrance. Stewards converge from north plaza."
                data-testid="input-alert-message"
              />
            </div>
            <div>
              <Label>Kind</Label>
              <select
                value={aKind}
                onChange={(e) => setAKind(e.target.value as CreateAlertBodyKind)}
                className="flex h-9 w-full rounded-md border border-input bg-input px-3 text-sm"
                data-testid="select-alert-kind"
              >
                <option value="crowd_panic">Crowd panic</option>
                <option value="fire">Fire</option>
                <option value="earthquake">Earthquake</option>
                <option value="flood">Flood</option>
                <option value="medical">Medical</option>
                <option value="evacuation">Evacuation</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <Label>Severity</Label>
              <select
                value={aSeverity}
                onChange={(e) =>
                  setASeverity(e.target.value as typeof aSeverity)
                }
                className="flex h-9 w-full rounded-md border border-input bg-input px-3 text-sm"
                data-testid="select-alert-severity"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <Label>Exit instructions (one per line)</Label>
              <Textarea
                rows={4}
                value={aInstructions}
                onChange={(e) => setAInstructions(e.target.value)}
                data-testid="input-alert-instructions"
              />
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowAlertForm(false)}>
              Cancel
            </Button>
            <Button
              onClick={submitAlert}
              disabled={createAlert.isPending}
              className="bg-rose-500 text-white hover:bg-rose-400"
              data-testid="button-submit-alert"
            >
              {createAlert.isPending ? "Broadcasting…" : "Broadcast now"}
            </Button>
          </div>
        </motion.div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Tasks list */}
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">All tasks</h2>
            <Sparkles className="h-4 w-4 text-violet-300" />
          </div>
          {tasksLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : !tasks || tasks.length === 0 ? (
            <div className="glass rounded-2xl p-10 text-center text-sm text-muted-foreground">
              No tasks yet — create one to get started.
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task, i) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="glass rounded-2xl p-4"
                  data-testid={`row-task-${task.id}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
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
                        className="mt-2 block text-base font-semibold hover:text-violet-300"
                        data-testid={`link-task-${task.id}`}
                      >
                        {task.title}
                      </Link>
                      <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                        {task.description}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                        {task.assignee && (
                          <span>Assignee: {task.assignee.name}</span>
                        )}
                        {task.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {task.location}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {task.status === "open" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAutoAssign(task.id)}
                          disabled={autoAssign.isPending}
                          className="gap-1.5"
                          data-testid={`button-auto-assign-${task.id}`}
                        >
                          <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                          Auto-assign
                        </Button>
                      )}
                      <Button
                        asChild
                        size="sm"
                        variant="ghost"
                        data-testid={`button-task-detail-${task.id}`}
                      >
                        <Link href={`/app/tasks/${task.id}`}>Details</Link>
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar - activity feed + volunteers */}
        <div className="space-y-6">
          <div className="glass rounded-2xl p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Activity className="h-4 w-4 text-violet-300" /> Recent activity
            </div>
            {!activity || activity.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Activity will appear as the team takes action.
              </p>
            ) : (
              <ol className="scrollbar-thin max-h-80 space-y-2 overflow-y-auto pr-2">
                {activity.map((a) => (
                  <li
                    key={a.id}
                    className="flex gap-2 text-xs"
                    data-testid={`activity-${a.id}`}
                  >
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
            )}
          </div>

          <div className="glass rounded-2xl p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Users className="h-4 w-4 text-emerald-300" /> Volunteers ({volunteers?.length ?? 0})
            </div>
            <div className="scrollbar-thin max-h-80 space-y-2 overflow-y-auto pr-2">
              {(volunteers ?? []).map((v) => (
                <Link
                  key={v.id}
                  href={`/app/volunteers?focus=${v.id}`}
                  className="flex items-center gap-2 rounded-lg bg-white/[0.04] px-2 py-1.5 text-xs hover:bg-white/[0.08]"
                  data-testid={`row-volunteer-${v.id}`}
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-sky-500 text-[10px] font-bold text-white">
                    {v.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{v.name}</div>
                    <div className="truncate text-muted-foreground">
                      {v.skills?.slice(0, 3).join(" · ") || "No skills set"}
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
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
