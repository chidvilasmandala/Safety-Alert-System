import { Redirect, useLocation } from "wouter";
import { useGetMyProfile } from "@workspace/api-client-react";
import { Loader2 } from "lucide-react";
import VolunteerDashboard from "@/pages/VolunteerDashboard";
import AdminDashboard from "@/pages/AdminDashboard";

function isProfileIncomplete(profile: {
  city?: string | null;
  skills?: string[] | null;
  lat?: number | null;
}) {
  const noCity = !profile.city || profile.city.trim() === "";
  const noSkills = !profile.skills || profile.skills.length === 0;
  const noLocation = profile.lat == null;
  return noCity && noSkills && noLocation;
}

export default function AppHome() {
  const [location] = useLocation();
  const { data: profile, isLoading, error } = useGetMyProfile();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
      </div>
    );
  }

  if (error || !profile) {
    return <Redirect to="/sign-in" />;
  }

  // First-time users: route to onboarding to pick role + fill details
  if (location === "/app" && isProfileIncomplete(profile)) {
    return <Redirect to="/app/onboarding" />;
  }

  return profile.role === "admin" ? <AdminDashboard /> : <VolunteerDashboard />;
}
