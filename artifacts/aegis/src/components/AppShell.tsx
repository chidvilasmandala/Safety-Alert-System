import { Link, useLocation } from "wouter";
import { useClerk, useUser } from "@clerk/react";
import {
  LayoutDashboard,
  ListChecks,
  Siren,
  Users,
  UserCircle,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useGetMyProfile } from "@workspace/api-client-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const NAV: NavItem[] = [
  { label: "Dashboard", to: "/app", icon: LayoutDashboard },
  { label: "Tasks", to: "/app/tasks", icon: ListChecks },
  { label: "Volunteers", to: "/app/volunteers", icon: Users, adminOnly: true },
  { label: "Alerts", to: "/app/alerts", icon: Siren },
  { label: "Profile", to: "/app/profile", icon: UserCircle },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { signOut } = useClerk();
  const { user } = useUser();
  const { data: profile } = useGetMyProfile();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = profile?.role === "admin";

  const items = NAV.filter((n) => !n.adminOnly || isAdmin);

  function NavLinks({ onClick }: { onClick?: () => void }) {
    return (
      <nav className="flex flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.to === "/app"
              ? location === "/app"
              : location === item.to || location.startsWith(item.to + "/");
          return (
            <Link
              key={item.to}
              href={item.to}
              onClick={onClick}
              data-testid={`link-nav-${item.label.toLowerCase()}`}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-white/10 text-white shadow-inner"
                  : "text-muted-foreground hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  active ? "text-violet-300" : "group-hover:text-white",
                )}
              />
              <span>{item.label}</span>
              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_2px_rgba(167,139,250,0.7)]" />
              )}
            </Link>
          );
        })}
      </nav>
    );
  }

  function SidebarInner({ onClose }: { onClose?: () => void }) {
    return (
      <div className="flex h-full flex-col gap-6 p-5">
        <div className="flex items-center justify-between">
          <Link href="/app" data-testid="link-home" className="inline-flex">
            <Logo />
          </Link>
          {onClose && (
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-white/5 hover:text-white lg:hidden"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="glass rounded-2xl p-3">
          <div className="flex items-center gap-3">
            {user?.imageUrl ? (
              <img
                src={user.imageUrl}
                alt={profile?.name ?? "User"}
                className="h-10 w-10 rounded-full ring-2 ring-violet-500/40"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-sky-500 text-sm font-semibold text-white">
                {(profile?.name ?? "U").charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div
                className="truncate text-sm font-semibold"
                data-testid="text-profile-name"
              >
                {profile?.name ?? "Loading…"}
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    isAdmin ? "bg-amber-400" : "bg-emerald-400",
                  )}
                />
                <span className="text-xs uppercase tracking-wider text-muted-foreground">
                  {profile?.role ?? "volunteer"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <NavLinks onClick={onClose} />

        <div className="mt-auto">
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-white"
            onClick={() => signOut({ redirectUrl: basePath || "/" })}
            data-testid="button-sign-out"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] w-full">
      {/* Desktop sidebar */}
      <aside className="hidden w-72 shrink-0 border-r border-white/5 bg-sidebar lg:block">
        <SidebarInner />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 border-r border-white/5 bg-sidebar lg:hidden">
            <SidebarInner onClose={() => setMobileOpen(false)} />
          </aside>
        </>
      )}

      <main className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/5 bg-background/80 px-4 py-3 backdrop-blur lg:hidden">
          <Logo />
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-muted-foreground hover:bg-white/5 hover:text-white"
            aria-label="Open menu"
            data-testid="button-mobile-menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1">{children}</div>
      </main>
    </div>
  );
}
