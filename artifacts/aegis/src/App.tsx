import { useEffect, useRef } from "react";
import {
  ClerkProvider,
  Show,
  useClerk,
} from "@clerk/react";
import { dark } from "@clerk/themes";
import {
  Switch,
  Route,
  Redirect,
  Router as WouterRouter,
  useLocation,
} from "wouter";
import {
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { queryClient } from "@/lib/queryClient";

import HomeRedirect from "@/pages/HomeRedirect";
import SignInPage from "@/pages/SignInPage";
import SignUpPage from "@/pages/SignUpPage";
import AppHome from "@/pages/AppHome";
import TaskDetail from "@/pages/TaskDetail";
import Profile from "@/pages/Profile";
import AlertsPage from "@/pages/AlertsPage";
import TasksList from "@/pages/TasksList";
import VolunteersPage from "@/pages/VolunteersPage";
import Onboarding from "@/pages/Onboarding";
import DemoSelector from "@/pages/DemoSelector";
import DemoVolunteerDashboard from "@/pages/DemoVolunteerDashboard";
import DemoAdminDashboard from "@/pages/DemoAdminDashboard";
import NotFound from "@/pages/not-found";
import { AppShell } from "@/components/AppShell";
import { EmergencyBoundary } from "@/components/EmergencyBoundary";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY");
}

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

const clerkAppearance = {
  baseTheme: dark,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl:
      typeof window !== "undefined"
        ? `${window.location.origin}${basePath}/logo.svg`
        : "/logo.svg",
    socialButtonsPlacement: "top" as const,
    socialButtonsVariant: "blockButton" as const,
  },
  variables: {
    colorPrimary: "#A78BFA",
    colorForeground: "#F1F5F9",
    colorMutedForeground: "#94A3B8",
    colorDanger: "#F43F5E",
    colorBackground: "rgba(15, 17, 30, 0.92)",
    colorInput: "rgba(255, 255, 255, 0.04)",
    colorInputForeground: "#F1F5F9",
    colorNeutral: "rgba(255, 255, 255, 0.10)",
    fontFamily: "Inter, system-ui, sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox:
      "bg-[#0F111E]/90 backdrop-blur-xl border border-white/10 shadow-[0_30px_80px_-20px_rgba(124,58,237,0.4)] rounded-2xl w-[440px] max-w-full overflow-hidden",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer:
      "!shadow-none !border-0 !bg-transparent !rounded-none border-t border-white/5",
    headerTitle: "text-white text-2xl font-bold",
    headerSubtitle: "text-slate-400",
    socialButtonsBlockButton:
      "border border-white/10 bg-white/5 hover:bg-white/10 text-white",
    socialButtonsBlockButtonText: "text-white font-medium",
    formFieldLabel: "text-slate-200 font-medium",
    formFieldInput:
      "bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-violet-400 focus:ring-violet-400/30",
    formButtonPrimary:
      "bg-gradient-to-r from-violet-500 to-sky-500 hover:from-violet-400 hover:to-sky-400 text-white font-semibold shadow-lg shadow-violet-500/30",
    footerActionLink: "text-violet-300 hover:text-violet-200 font-medium",
    footerActionText: "text-slate-400",
    footerAction: "bg-transparent",
    dividerText: "text-slate-500",
    dividerLine: "bg-white/10",
    identityPreviewEditButton: "text-violet-300 hover:text-violet-200",
    formFieldSuccessText: "text-emerald-400",
    alertText: "text-rose-300",
    alert: "bg-rose-500/10 border border-rose-500/30",
    otpCodeFieldInput:
      "bg-white/5 border border-white/10 text-white focus:border-violet-400",
    formFieldRow: "",
    main: "",
    logoBox: "justify-center",
    logoImage: "h-9 w-auto",
  },
};

function AuthedAppShell() {
  return (
    <Show when="signed-in" fallback={<Redirect to="/sign-in" />}>
      <EmergencyBoundary>
        <AppShell>
          <Switch>
            <Route path="/app" component={AppHome} />
            <Route path="/app/onboarding" component={Onboarding} />
            <Route path="/app/tasks/:id" component={TaskDetail} />
            <Route path="/app/tasks" component={TasksList} />
            <Route path="/app/alerts" component={AlertsPage} />
            <Route path="/app/profile" component={Profile} />
            <Route path="/app/volunteers" component={VolunteersPage} />
            <Route component={NotFound} />
          </Switch>
        </AppShell>
      </EmergencyBoundary>
    </Show>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);

  return null;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome to Aegis",
            subtitle: "Sign in to your operations console",
          },
        },
        signUp: {
          start: {
            title: "Join Aegis",
            subtitle: "Create your account in 60 seconds",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <Switch>
            <Route path="/" component={HomeRedirect} />
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            <Route path="/demo" component={DemoSelector} />
            <Route path="/demo/volunteer" component={DemoVolunteerDashboard} />
            <Route path="/demo/admin" component={DemoAdminDashboard} />
            <Route path="/app/:rest*" component={AuthedAppShell} />
            <Route path="/app" component={AuthedAppShell} />
            <Route component={NotFound} />
          </Switch>
        </TooltipProvider>
        <Toaster
          theme="dark"
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            style: {
              background: "rgba(15, 17, 30, 0.95)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#F1F5F9",
              backdropFilter: "blur(12px)",
            },
          }}
        />
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
