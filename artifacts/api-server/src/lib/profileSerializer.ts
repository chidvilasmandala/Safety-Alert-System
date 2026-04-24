import { type Profile } from "@workspace/db";

export function serializeProfile(p: Profile) {
  return {
    id: p.id,
    userId: p.userId,
    name: p.name,
    email: p.email ?? null,
    avatarUrl: p.avatarUrl ?? null,
    role: p.role,
    skills: p.skills ?? [],
    availability: p.availability,
    bio: p.bio ?? null,
    city: p.city ?? null,
    lat: p.lat ?? null,
    lng: p.lng ?? null,
    createdAt: p.createdAt.toISOString(),
  };
}
