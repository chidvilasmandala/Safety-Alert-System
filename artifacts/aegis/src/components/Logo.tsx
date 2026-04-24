import { cn } from "@/lib/utils";

export function Logo({
  className,
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative">
        <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-500/40 via-sky-500/30 to-emerald-500/40 blur-md" />
        <svg
          viewBox="0 0 64 64"
          className="relative h-9 w-9"
          fill="none"
          aria-hidden
        >
          <defs>
            <linearGradient id="aegis-g" x1="0" y1="0" x2="64" y2="64">
              <stop offset="0%" stopColor="#A78BFA" />
              <stop offset="50%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#34D399" />
            </linearGradient>
          </defs>
          <path
            d="M32 4 L56 14 V32 C56 46 45 56 32 60 C19 56 8 46 8 32 V14 Z"
            fill="url(#aegis-g)"
          />
          <path d="M32 18 L42 34 H22 Z" fill="#0A0E1A" />
          <circle cx="32" cy="40" r="3" fill="#0A0E1A" />
        </svg>
      </div>
      {showText && (
        <div className="flex items-baseline gap-1">
          <span className="text-xl font-bold tracking-tight">Aegis</span>
          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            ops
          </span>
        </div>
      )}
    </div>
  );
}
