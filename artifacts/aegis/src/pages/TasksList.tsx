import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Loader2, MapPin } from "lucide-react";
import {
  useListTasks,
  useGetMyProfile,
} from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";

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

export default function TasksList() {
  const { data: profile } = useGetMyProfile();
  const isAdmin = profile?.role === "admin";
  const [status, setStatus] = useState<
    "all" | "open" | "assigned" | "in_progress" | "completed"
  >("all");

  const { data: tasks, isLoading } = useListTasks(
    status === "all" ? undefined : { status },
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Operations</p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
            <span className="gradient-text">Tasks</span> board
          </h1>
        </div>
        <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-white/5 p-1 text-xs">
          {(["all", "open", "assigned", "in_progress", "completed"] as const).map(
            (f) => (
              <button
                key={f}
                onClick={() => setStatus(f)}
                className={`rounded-lg px-3 py-1.5 font-medium capitalize transition-colors ${
                  status === f
                    ? "bg-white/10 text-white"
                    : "text-muted-foreground hover:text-white"
                }`}
                data-testid={`tasks-filter-${f}`}
              >
                {f.replace("_", " ")}
              </button>
            ),
          )}
        </div>
      </div>

      {!isAdmin && (
        <div className="glass rounded-2xl p-4 text-sm text-muted-foreground">
          You're viewing the public task board. Only your assigned tasks can be
          worked on directly — see them on your{" "}
          <Link href="/app" className="text-violet-300 hover:text-violet-200">
            dashboard
          </Link>
          .
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
        </div>
      ) : !tasks || tasks.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-sm text-muted-foreground">
          No tasks match this filter.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {tasks.map((task, i) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass rounded-2xl p-5 hover:bg-white/[0.06]"
            >
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="outline" className={priorityColors[task.priority] ?? ""}>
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
                className="mt-3 block text-lg font-semibold hover:text-violet-300"
              >
                {task.title}
              </Link>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {task.description}
              </p>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>{task.assignee?.name ?? "Unassigned"}</span>
                {task.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {task.location}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
