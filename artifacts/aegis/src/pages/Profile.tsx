import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, MapPin, Save, ShieldAlert, X } from "lucide-react";
import {
  useGetMyProfile,
  useUpdateMyProfile,
  useSetMyRole,
  getGetMyProfileQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useGeolocation } from "@/hooks/useGeolocation";

export default function Profile() {
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useGetMyProfile();
  const update = useUpdateMyProfile();
  const setRole = useSetMyRole();
  const geo = useGeolocation(false);

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [availability, setAvailability] = useState<
    "available" | "busy" | "off_duty"
  >("available");

  useEffect(() => {
    if (profile) {
      setName(profile.name ?? "");
      setBio(profile.bio ?? "");
      setCity(profile.city ?? "");
      setSkills(profile.skills ?? []);
      setAvailability(profile.availability ?? "available");
    }
  }, [profile]);

  function addSkill() {
    const v = skillInput.trim();
    if (!v) return;
    if (!skills.includes(v)) setSkills([...skills, v]);
    setSkillInput("");
  }

  function save() {
    update.mutate(
      {
        data: {
          name,
          bio,
          city,
          skills,
          availability,
          ...(geo.status === "ready"
            ? { lat: geo.lat, lng: geo.lng }
            : {}),
        },
      },
      {
        onSuccess: () => {
          toast.success("Profile saved");
          queryClient.invalidateQueries({ queryKey: getGetMyProfileQueryKey() });
        },
        onError: () => toast.error("Could not save"),
      },
    );
  }

  function toggleAdmin() {
    const next = profile?.role === "admin" ? "volunteer" : "admin";
    setRole.mutate(
      { data: { role: next } },
      {
        onSuccess: () => {
          toast.success(
            next === "admin"
              ? "You're now an admin (demo mode)"
              : "Switched to volunteer",
          );
          queryClient.invalidateQueries({ queryKey: getGetMyProfileQueryKey() });
        },
        onError: () => toast.error("Could not change role"),
      },
    );
  }

  if (isLoading || !profile) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-4 sm:p-8">
      <div>
        <p className="text-sm text-muted-foreground">Your profile</p>
        <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
          Tune your <span className="gradient-text">match signals</span>
        </h1>
        <p className="mt-2 text-muted-foreground">
          The more we know, the better the matches. All fields are optional.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong rounded-3xl p-6 sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label>Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-testid="input-profile-name"
            />
          </div>
          <div>
            <Label>City</Label>
            <Input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="San Francisco, CA"
              data-testid="input-profile-city"
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Bio</Label>
            <Textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A few lines about your background and what you love to help with."
              data-testid="input-profile-bio"
            />
          </div>

          <div className="sm:col-span-2">
            <Label>Skills</Label>
            <div className="flex gap-2">
              <Input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="e.g. first-aid, mandarin, logistics"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                data-testid="input-profile-skill"
              />
              <Button
                type="button"
                variant="outline"
                onClick={addSkill}
                data-testid="button-add-skill"
              >
                Add
              </Button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {skills.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1 rounded-md bg-violet-500/10 px-2 py-1 text-xs text-violet-200"
                >
                  {s}
                  <button
                    onClick={() => setSkills(skills.filter((x) => x !== s))}
                    className="rounded-full p-0.5 hover:bg-white/10"
                    aria-label={`Remove ${s}`}
                    data-testid={`button-remove-skill-${s}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              {skills.length === 0 && (
                <span className="text-xs text-muted-foreground">
                  No skills yet — add a few to start matching.
                </span>
              )}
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
              data-testid="select-availability"
            >
              <option value="available">Available</option>
              <option value="busy">Busy</option>
              <option value="off_duty">Off duty</option>
            </select>
          </div>

          <div>
            <Label>Location coordinates</Label>
            <div className="flex gap-2">
              <div className="flex h-9 flex-1 items-center rounded-md border border-input bg-input px-3 text-sm text-muted-foreground">
                {geo.status === "ready"
                  ? `${geo.lat.toFixed(4)}, ${geo.lng.toFixed(4)}`
                  : profile.lat != null
                    ? `${profile.lat.toFixed(4)}, ${profile.lng?.toFixed(4)}`
                    : "Not set"}
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={geo.request}
                className="gap-1.5"
                data-testid="button-detect-gps"
              >
                <MapPin className="h-3.5 w-3.5" /> Detect
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button
            onClick={save}
            disabled={update.isPending}
            className="gap-2 bg-gradient-to-r from-violet-500 to-sky-500 text-white"
            data-testid="button-save-profile"
          >
            <Save className="h-4 w-4" />
            {update.isPending ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </motion.div>

      <div className="glass rounded-2xl border-amber-500/20 p-5">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div className="flex-1">
            <div className="font-semibold">
              Demo mode · self-promote to admin
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              For exploration purposes you can switch yourself between
              volunteer and admin to see both consoles. In production this
              would be controlled by an organisation owner.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleAdmin}
            disabled={setRole.isPending}
            data-testid="button-toggle-role"
          >
            {profile.role === "admin" ? "Switch to volunteer" : "Become admin"}
          </Button>
        </div>
      </div>
    </div>
  );
}
