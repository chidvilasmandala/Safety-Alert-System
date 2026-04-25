export type DemoRole = "volunteer" | "admin";

export interface DemoTask {
  id: string;
  title: string;
  description: string;
  status: "open" | "assigned" | "in_progress" | "completed";
  priority: "low" | "medium" | "high" | "critical";
  location: string;
  lat: number;
  lng: number;
  skills: string[];
  assignee?: { id: string; name: string };
  matchScore?: number;
  createdAt: string;
}

export interface DemoVolunteer {
  id: string;
  name: string;
  city: string;
  skills: string[];
  availability: "available" | "busy" | "off";
  matchScore?: number;
  rank?: number;
}

export interface DemoActivity {
  id: string;
  message: string;
  createdAt: string;
}

const ANCHOR_LAT = 28.6139;
const ANCHOR_LNG = 77.209;

const offset = (delta: number) => delta * 0.009;

export const DEMO_TASKS: DemoTask[] = [
  {
    id: "demo-task-1",
    title: "Distribute drinking water at Block C",
    description:
      "Heat advisory in effect — set up hydration station at the community shelter and rotate volunteers every 90 minutes.",
    status: "assigned",
    priority: "high",
    location: "Block C Shelter, Karol Bagh",
    lat: ANCHOR_LAT + offset(0.4),
    lng: ANCHOR_LNG + offset(0.6),
    skills: ["Logistics", "First aid"],
    assignee: { id: "demo-vol-1", name: "Aanya Sharma" },
    matchScore: 96,
    createdAt: new Date(Date.now() - 1000 * 60 * 24).toISOString(),
  },
  {
    id: "demo-task-2",
    title: "Triage walk-ins at North Tent",
    description:
      "Two clinicians needed to triage walk-ins arriving from the displacement area. Bring stethoscope + flashlight.",
    status: "in_progress",
    priority: "critical",
    location: "North Tent, Civil Lines",
    lat: ANCHOR_LAT + offset(1.1),
    lng: ANCHOR_LNG - offset(0.3),
    skills: ["Medical", "Triage"],
    assignee: { id: "demo-vol-2", name: "Ravi Iyer" },
    matchScore: 92,
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "demo-task-3",
    title: "Translate intake forms (Bangla)",
    description:
      "Help intake desk translate forms for new arrivals. Remote-friendly — 30 minute commitment.",
    status: "open",
    priority: "medium",
    location: "Remote",
    lat: ANCHOR_LAT - offset(0.2),
    lng: ANCHOR_LNG + offset(0.05),
    skills: ["Translation", "Bangla"],
    matchScore: 88,
    createdAt: new Date(Date.now() - 1000 * 60 * 200).toISOString(),
  },
  {
    id: "demo-task-4",
    title: "Drive supplies to Sector 17",
    description:
      "Pickup truck volunteer needed to ferry tarps + blankets to Sector 17 staging area.",
    status: "open",
    priority: "high",
    location: "Sector 17, Noida",
    lat: ANCHOR_LAT + offset(2.4),
    lng: ANCHOR_LNG + offset(2.1),
    skills: ["Driving", "Logistics"],
    matchScore: 81,
    createdAt: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
  },
  {
    id: "demo-task-5",
    title: "Family reunification calls",
    description:
      "Volunteer needed at the call center to help reconnect families separated during evacuation.",
    status: "completed",
    priority: "medium",
    location: "Aegis HQ — Operations Floor",
    lat: ANCHOR_LAT - offset(0.05),
    lng: ANCHOR_LNG - offset(0.05),
    skills: ["Communication", "Empathy"],
    assignee: { id: "demo-vol-3", name: "Priya Menon" },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
  },
];

export const DEMO_VOLUNTEERS: DemoVolunteer[] = [
  {
    id: "demo-vol-1",
    name: "Aanya Sharma",
    city: "Karol Bagh",
    skills: ["First aid", "Logistics", "Hindi"],
    availability: "available",
    matchScore: 96,
    rank: 1,
  },
  {
    id: "demo-vol-2",
    name: "Ravi Iyer",
    city: "Civil Lines",
    skills: ["Medical", "Triage", "English"],
    availability: "busy",
    matchScore: 92,
    rank: 2,
  },
  {
    id: "demo-vol-3",
    name: "Priya Menon",
    city: "Connaught Place",
    skills: ["Communication", "Empathy", "Tamil"],
    availability: "available",
    matchScore: 88,
    rank: 3,
  },
  {
    id: "demo-vol-4",
    name: "Kabir Singh",
    city: "Dwarka",
    skills: ["Driving", "Logistics"],
    availability: "available",
    matchScore: 81,
    rank: 4,
  },
  {
    id: "demo-vol-5",
    name: "Maya Patel",
    city: "Saket",
    skills: ["Translation", "Bangla", "Hindi"],
    availability: "off",
    matchScore: 75,
    rank: 5,
  },
  {
    id: "demo-vol-6",
    name: "Arjun Rao",
    city: "Noida 17",
    skills: ["Engineering", "Power"],
    availability: "available",
    matchScore: 71,
    rank: 6,
  },
];

export const DEMO_ACTIVITY: DemoActivity[] = [
  {
    id: "a1",
    message: "Aanya Sharma accepted “Distribute drinking water at Block C”",
    createdAt: new Date(Date.now() - 1000 * 60 * 6).toISOString(),
  },
  {
    id: "a2",
    message: "New critical task: Triage walk-ins at North Tent",
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: "a3",
    message: "Auto-match found: Ravi Iyer ↔ Triage walk-ins (score 92)",
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: "a4",
    message: "Priya Menon completed “Family reunification calls”",
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
  },
  {
    id: "a5",
    message: "Demo emergency drill broadcast resolved by admin",
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
];

export const DEMO_STATS = {
  volunteersConnected: 247,
  openTasks: 38,
  matchedToday: 124,
  avgMatchScore: 94,
};

export const DEMO_USER_LOCATION = { lat: ANCHOR_LAT, lng: ANCHOR_LNG };

export const DEMO_PROFILE_VOLUNTEER = {
  id: "demo-me-vol",
  name: "Demo Volunteer",
  city: "New Delhi",
  skills: ["First aid", "Logistics"],
  availability: "available" as const,
  role: "volunteer" as const,
  lat: ANCHOR_LAT,
  lng: ANCHOR_LNG,
};

export const DEMO_PROFILE_ADMIN = {
  id: "demo-me-admin",
  name: "Demo Operator",
  city: "New Delhi",
  orgName: "Aegis Demo Ops",
  role: "admin" as const,
  lat: ANCHOR_LAT,
  lng: ANCHOR_LNG,
};

export const DEMO_MODE_KEY = "aegis-demo-mode";

export function setDemoMode(role: DemoRole) {
  try {
    localStorage.setItem(DEMO_MODE_KEY, role);
  } catch {
    /* ignore */
  }
}

export function clearDemoMode() {
  try {
    localStorage.removeItem(DEMO_MODE_KEY);
  } catch {
    /* ignore */
  }
}

export function getDemoMode(): DemoRole | null {
  try {
    const v = localStorage.getItem(DEMO_MODE_KEY);
    return v === "volunteer" || v === "admin" ? v : null;
  } catch {
    return null;
  }
}
