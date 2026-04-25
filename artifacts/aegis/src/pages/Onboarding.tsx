import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowRight,
  Check,
  Loader2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  useGetMyProfile,
  useUpdateMyProfile,
  useSetMyRole,
  getGetMyProfileQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGeolocation } from "@/hooks/useGeolocation";
import { Logo } from "@/components/Logo";

type Role = "volunteer" | "admin";

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useGetMyProfile();
  const update = useUpdateMyProfile();
  const setRole = useSetMyRole();
  const geo = useGeolocation(false);

  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRoleState] = useState<Role>("volunteer");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [availability, setAvailability] = useState<
    "available" | "busy" | "off_duty"
  >("available");
  const [orgName, setOrgName] = useState("");

  useEffect(() => {
    if (profile) {
      setName(profile.name ?? "");
      setCity(profile.city ?? "");
      setSkills(profile.skills ?? []);
      setAvailability(profile.availability ?? "available");
      if (profile.role === "admin") setRoleState("admin");
    }
  }, [profile]);

  function addSkill() {
    const v = skillInput.trim();
    if (!v) return;
    if (!skills.includes(v)) setSkills([...skills, v]);
    setSkillInput("");
  }

  const skillSuggestions = [
    "first-aid",
    "logistics",
    "translator",
    "driving",
    "search-and-rescue",
    "mental-health",
    "shelter-ops",
    "comms",
  ];

  const isSubmitting = update.isPending || setRole.isPending;

  async function finish() {
    try {
      await update.mutateAsync({
        data: {
          name: name.trim() || (profile?.name ?? "Volunteer"),
          city: city.trim(),
          bio:
            role === "admin" && orgName.trim()
              ? `Coordinator at ${orgName.trim()}`
              : (profile?.bio ?? ""),
          skills,
          availability,
          ...(geo.status === "ready" ? { lat: geo.lat, lng: geo.lng } : {}),
        },
      });

      if (profile && profile.role !== role) {
        await setRole.mutateAsync({ data: { role } });
      }

      await queryClient.invalidateQueries({
        queryKey: getGetMyProfileQueryKey(),
      });
      toast.success(
        role === "admin"
          ? "Welcome, coordinator. Your console is ready."
          : "Profile saved. Let's match you with what matters.",
      );
      setLocation("/app");
    } catch {
      toast.error("Couldn't save your details. Please try again.");
    }
  }

  if (isLoading || !profile) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-4xl space-y-8 p-4 sm:p-8">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(124,58,237,0.18),transparent_70%)]" />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Setup · step {step} of 2
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span
            className={`h-1.5 w-6 rounded-full ${
              step >= 1 ? "bg-violet-400" : "bg-white/10"
            }`}
          />
          <span
            className={`h-1.5 w-6 rounded-full ${
              step >= 2 ? "bg-sky-400" : "bg-white/10"
            }`}
          />
        </div>
      </div>

      {step === 1 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">
              How will you use{" "}
              <span className="gradient-text">Aegis</span>?
            </h1>
            <p className="mt-2 text-muted-foreground">
              Choose a path. You can switch later from your profile.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <RoleCard
              active={role === "volunteer"}
              onSelect={() => setRoleState("volunteer")}
              icon={<Users className="h-5 w-5 text-violet-300" />}
              title="Volunteer"
              accent="from-violet-500/15 via-violet-500/5 to-transparent"
              ring="ring-violet-400/50"
              testId="role-volunteer"
              points={[
                "Receive smart-matched tasks near you",
                "Get GPS exit guidance during alerts",
                "Track your impact in real time",
              ]}
            />
            <RoleCard
              active={role === "admin"}
              onSelect={() => setRoleState("admin")}
              icon={<ShieldCheck className="h-5 w-5 text-sky-300" />}
              title="Administrator"
              accent="from-sky-500/15 via-sky-500/5 to-transparent"
              ring="ring-sky-400/50"
              testId="role-admin"
              points={[
                "Dispatch tasks to the right volunteers",
                "Broadcast emergency sirens with directions",
                "Monitor live operations & response times",
              ]}
            />
          </div>

          <div className="flex justify-end">
            <Button
              onClick={() => setStep(2)}
              className="gap-1.5 bg-gradient-to-r from-violet-500 to-sky-500 text-white"
              data-testid="button-onboarding-next"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      )}

      {step === 2 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">
              Tell us a bit{" "}
              <span className="gradient-text">about you</span>
            </h1>
            <p className="mt-2 text-muted-foreground">
              {role === "admin"
                ? "These details power the dispatch console and team rosters."
                : "Your skills and location help us match you faster when it counts."}
            </p>
          </div>

          <div className="glass-strong space-y-5 rounded-3xl p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <Label>Display name</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  data-testid="input-onboarding-name"
                />
              </div>
              <div>
                <Label>City / region</Label>
                <Input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="San Francisco, CA"
                  data-testid="input-onboarding-city"
                />
              </div>

              {role === "admin" && (
                <div className="sm:col-span-2">
                  <Label>Organisation</Label>
                  <Input
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="e.g. Bay Area Emergency Network"
                    data-testid="input-onboarding-org"
                  />
                </div>
              )}

              <div className="sm:col-span-2">
                <Label>
                  {role === "admin"
                    ? "What does your team handle?"
                    : "Your skills"}
                </Label>
                <div className="flex gap-2">
                  <Input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    placeholder={
                      role === "admin"
                        ? "Add focus areas (e.g. evacuations, medical)"
                        : "Add a skill and press enter"
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    data-testid="input-onboarding-skill"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addSkill}
                    data-testid="button-onboarding-add-skill"
                  >
                    Add
                  </Button>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {skillSuggestions
                    .filter((s) => !skills.includes(s))
                    .map((s) => (
                      <button
                        key={s}
                        onClick={() => setSkills([...skills, s])}
                        className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-muted-foreground hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-violet-200"
                        data-testid={`button-suggest-skill-${s}`}
                      >
                        + {s}
                      </button>
                    ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 rounded-md bg-violet-500/10 px-2 py-1 text-xs text-violet-200"
                    >
                      {s}
                      <button
                        onClick={() =>
                          setSkills(skills.filter((x) => x !== s))
                        }
                        className="rounded-full p-0.5 hover:bg-white/10"
                        aria-label={`Remove ${s}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <Label>Availability</Label>
                <select
                  value={availability}
                  onChange={(e) =>
                    setAvailability(e.target.value as typeof availability)
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-input px-3 text-sm"
                  data-testid="select-onboarding-availability"
                >
                  <option value="available">Available now</option>
                  <option value="busy">Busy</option>
                  <option value="off_duty">Off duty</option>
                </select>
              </div>
              <div>
                <Label>Location coordinates</Label>
                <div className="flex gap-2">
                  <div className="flex h-9 flex-1 items-center rounded-md border border-input bg-input px-3 text-xs text-muted-foreground">
                    {geo.status === "ready"
                      ? `${geo.lat.toFixed(4)}, ${geo.lng.toFixed(4)}`
                      : profile.lat != null
                        ? `${profile.lat.toFixed(4)}, ${profile.lng?.toFixed(4)}`
                        : "Not set — enables nav & matching"}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={geo.request}
                    className="gap-1.5"
                    data-testid="button-onboarding-gps"
                  >
                    <MapPin className="h-3.5 w-3.5" /> Detect
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5">
              <Button
                variant="ghost"
                onClick={() => setStep(1)}
                data-testid="button-onboarding-back"
              >
                Back
              </Button>
              <Button
                onClick={finish}
                disabled={isSubmitting}
                className="gap-1.5 bg-gradient-to-r from-violet-500 via-sky-500 to-emerald-500 text-white shadow-lg shadow-violet-500/30"
                data-testid="button-onboarding-finish"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {role === "admin"
                  ? "Open admin console"
                  : "Enter volunteer hub"}
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function RoleCard({
  active,
  onSelect,
  icon,
  title,
  points,
  accent,
  ring,
  testId,
}: {
  active: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  title: string;
  points: string[];
  accent: string;
  ring: string;
  testId: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      data-testid={`button-${testId}`}
      className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-5 text-left transition-all hover:border-white/20 ${
        active ? `ring-2 ${ring} border-transparent` : ""
      }`}
    >
      <div
        className={`absolute inset-0 -z-10 bg-gradient-to-br ${accent} opacity-80`}
      />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5">
            {icon}
          </div>
          <span className="text-base font-semibold">{title}</span>
        </div>
        {active && (
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
            <Check className="h-3.5 w-3.5" />
          </div>
        )}
      </div>
      <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
        {points.map((p) => (
          <li key={p} className="flex items-start gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-white/40" />
            {p}
          </li>
        ))}
      </ul>
    </button>
  );
}
