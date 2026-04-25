import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Loader2, MapPin } from "lucide-react";
import { useSearch } from "wouter";
import { useListVolunteers } from "@workspace/api-client-react";

export default function VolunteersPage() {
  const { data: volunteers, isLoading } = useListVolunteers();
  const search = useSearch();
  const focusId = new URLSearchParams(search).get("focus");
  const focusRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (focusId && focusRef.current) {
      focusRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [focusId, volunteers]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-8">
      <div>
        <p className="text-sm text-muted-foreground">Roster</p>
        <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
          The <span className="gradient-text">team</span>
        </h1>
        <p className="mt-2 text-muted-foreground">
          Everyone who's signed up to help — with their skills, availability,
          and last-known location.
        </p>
      </div>
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
        </div>
      ) : !volunteers || volunteers.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-sm text-muted-foreground">
          No volunteers yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {volunteers.map((v, i) => {
            const isFocused = focusId === v.id;
            return (
            <motion.div
              key={v.id}
              ref={isFocused ? focusRef : undefined}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`glass rounded-2xl p-5 transition ${
                isFocused ? "ring-2 ring-violet-400/60 shadow-lg shadow-violet-500/20" : ""
              }`}
              data-testid={`card-volunteer-${v.id}`}
            >
              <div className="flex items-center gap-3">
                {v.avatarUrl ? (
                  <img
                    src={v.avatarUrl}
                    alt={v.name}
                    className="h-12 w-12 rounded-full ring-2 ring-violet-500/30"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-sky-500 text-base font-bold text-white">
                    {v.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{v.name}</div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        v.availability === "available"
                          ? "bg-emerald-400"
                          : v.availability === "busy"
                            ? "bg-amber-400"
                            : "bg-slate-400"
                      }`}
                    />
                    <span className="capitalize text-muted-foreground">
                      {v.availability.replace("_", " ")}
                    </span>
                    <span className="text-muted-foreground">·</span>
                    <span className="text-muted-foreground">{v.role}</span>
                  </div>
                </div>
              </div>
              {v.bio && (
                <p className="mt-3 line-clamp-2 text-xs text-muted-foreground">
                  {v.bio}
                </p>
              )}
              {v.skills && v.skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {v.skills.slice(0, 6).map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-violet-500/10 px-2 py-0.5 text-[11px] text-violet-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
              {v.city && (
                <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  {v.city}
                </div>
              )}
            </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
