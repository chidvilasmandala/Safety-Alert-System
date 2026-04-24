import { useState } from "react";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Siren } from "lucide-react";
import {
  useListAlerts,
  useResolveAlert,
  useGetMyProfile,
  getListAlertsQueryKey,
  getListActiveAlertsQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";

const severityColors: Record<string, string> = {
  low: "bg-slate-500/15 text-slate-300",
  medium: "bg-sky-500/15 text-sky-300",
  high: "bg-amber-500/15 text-amber-300",
  critical: "bg-rose-500/15 text-rose-300",
};

export default function AlertsPage() {
  const queryClient = useQueryClient();
  const { data: profile } = useGetMyProfile();
  const isAdmin = profile?.role === "admin";
  const [filter, setFilter] = useState<"all" | "active" | "resolved">("all");

  const { data: alerts, isLoading } = useListAlerts();
  const resolve = useResolveAlert();

  const filtered = (alerts ?? []).filter((a) =>
    filter === "all" ? true : a.status === filter,
  );

  function handleResolve(id: string) {
    resolve.mutate(
      { id },
      {
        onSuccess: () => {
          toast.success("Alert resolved");
          queryClient.invalidateQueries({ queryKey: getListAlertsQueryKey() });
          queryClient.invalidateQueries({
            queryKey: getListActiveAlertsQueryKey(undefined),
          });
        },
      },
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Alerts log</p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
            Every <span className="gradient-text">incident</span>, accounted for.
          </h1>
        </div>
        <div className="flex gap-1 rounded-xl border border-white/10 bg-white/5 p-1 text-xs">
          {(["all", "active", "resolved"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 font-medium capitalize transition-colors ${
                filter === f
                  ? "bg-white/10 text-white"
                  : "text-muted-foreground hover:text-white"
              }`}
              data-testid={`filter-${f}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-sm text-muted-foreground">
          No alerts in this view.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`glass rounded-2xl p-5 ${
                a.status === "active" ? "border-rose-500/30" : ""
              }`}
              data-testid={`row-alert-${a.id}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${severityColors[a.severity] ?? ""}`}
                    >
                      {a.severity}
                    </span>
                    <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                      {a.kind.replace("_", " ")}
                    </span>
                    {a.status === "active" ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                        <Siren className="h-3 w-3" /> Active
                      </span>
                    ) : (
                      <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Resolved
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-lg font-semibold">{a.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {a.message}
                  </p>
                  <div className="mt-2 text-xs text-muted-foreground">
                    {new Date(a.createdAt).toLocaleString()}
                    {a.resolvedAt
                      ? ` · resolved ${new Date(a.resolvedAt).toLocaleString()}`
                      : ""}
                  </div>
                </div>
                {a.status === "active" && isAdmin && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleResolve(a.id)}
                    disabled={resolve.isPending}
                    data-testid={`button-resolve-alert-${a.id}`}
                  >
                    Resolve
                  </Button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
