import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Compass,
  MapPin,
  ShieldCheck,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiren } from "@/hooks/useSiren";
import type { CachedAlert } from "@/lib/geo-cache";

interface Props {
  alert: CachedAlert;
  onAcknowledge: () => void;
  acknowledging?: boolean;
}

export function EmergencyOverlay({ alert, onAcknowledge, acknowledging }: Props) {
  useSiren(true);

  return (
    <AnimatePresence>
      <motion.div
        key="emergency"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-8"
        data-testid="emergency-overlay"
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm animate-siren-pulse" />

        <motion.div
          initial={{ scale: 0.9, y: 24, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 22 }}
          className="glass-strong relative w-full max-w-2xl overflow-hidden rounded-3xl glow-rose"
        >
          {/* Pulse ring on icon */}
          <div className="border-b border-white/10 bg-gradient-to-br from-rose-600/30 via-rose-500/10 to-transparent p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="relative">
                <div className="absolute inset-0 rounded-2xl bg-rose-500/40 animate-pulse-ring" />
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500 shadow-lg shadow-rose-500/40">
                  <AlertTriangle className="h-7 w-7 text-white" />
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-rose-300">
                  <Volume2 className="h-3.5 w-3.5" />
                  Active emergency · {alert.severity}
                </div>
                <h2
                  className="mt-1 text-2xl font-bold leading-tight text-white sm:text-3xl"
                  data-testid="text-emergency-title"
                >
                  {alert.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-rose-100/90">
                  {alert.message}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 p-6 sm:grid-cols-2 sm:gap-6 sm:p-8">
            {alert.direction && (
              <div className="glass rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                  <Compass className="h-4 w-4" /> Move toward
                </div>
                <div
                  className="mt-2 flex items-baseline gap-2"
                  data-testid="text-exit-direction"
                >
                  <span className="text-4xl font-bold gradient-text">
                    {alert.direction}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {alert.bearing != null
                      ? `${Math.round(alert.bearing)}°`
                      : ""}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Head this compass direction to exit the danger zone.
                </p>
              </div>
            )}

            {alert.distanceKm != null && (
              <div className="glass rounded-2xl p-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                  <MapPin className="h-4 w-4" /> Distance to incident
                </div>
                <div className="mt-2 text-4xl font-bold">
                  {alert.distanceKm < 1
                    ? `${Math.round(alert.distanceKm * 1000)}m`
                    : `${alert.distanceKm.toFixed(2)}km`}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {alert.location ?? "Approximate epicenter"}
                </p>
              </div>
            )}
          </div>

          {alert.exitInstructions && alert.exitInstructions.length > 0 && (
            <div className="border-t border-white/10 px-6 pb-6 sm:px-8">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Exit instructions
              </div>
              <ol className="mt-3 space-y-2">
                {alert.exitInstructions.map((step, i) => (
                  <li
                    key={i}
                    className="flex gap-3 rounded-xl bg-white/5 px-3 py-2.5 text-sm"
                    data-testid={`text-exit-step-${i}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-300">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="border-t border-white/10 bg-black/20 p-6 sm:p-8">
            <Button
              size="lg"
              className="w-full gap-2 bg-gradient-to-r from-emerald-500 to-emerald-400 text-emerald-950 hover:from-emerald-400 hover:to-emerald-300"
              onClick={onAcknowledge}
              disabled={acknowledging}
              data-testid="button-acknowledge-alert"
            >
              <ShieldCheck className="h-5 w-5" />
              {acknowledging ? "Silencing…" : "I am safe — silence siren"}
            </Button>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              The alert remains active for everyone else until an admin resolves it.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
