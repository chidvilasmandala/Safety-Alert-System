import { type Task, type Profile } from "@workspace/db";
import { serializeProfile } from "./profileSerializer";

export function serializeTask(t: Task, assignee?: Profile | null) {
  return {
    id: t.id,
    title: t.title,
    description: t.description,
    skills: t.skills ?? [],
    priority: t.priority,
    status: t.status,
    location: t.location ?? null,
    lat: t.lat ?? null,
    lng: t.lng ?? null,
    scheduledFor: t.scheduledFor ? t.scheduledFor.toISOString() : null,
    assignedTo: t.assignedTo ?? null,
    assignee: assignee ? serializeProfile(assignee) : null,
    createdBy: t.createdBy ?? null,
    createdAt: t.createdAt.toISOString(),
  };
}
