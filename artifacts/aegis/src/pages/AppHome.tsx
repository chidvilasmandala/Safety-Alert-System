import { Redirect } from "wouter";
import { useGetMyProfile } from "@workspace/api-client-react";
import { Loader2 } from "lucide-react";
import VolunteerDashboard from "@/pages/VolunteerDashboard";
import AdminDashboard from "@/pages/AdminDashboard";

export default function AppHome() {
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

  return profile.role === "admin" ? <AdminDashboard /> : <VolunteerDashboard />;
}
