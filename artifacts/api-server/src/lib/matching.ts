/**
 * Smart matching engine: skill match + location proximity + availability.
 * Score is 0..100 weighted: skill 50%, location 30%, availability 20%.
 */

import { type Profile, type Task } from "@workspace/db";

export interface MatchScore {
  score: number;
  skillScore: number;
  locationScore: number;
  availabilityScore: number;
  matchingSkills: string[];
  distanceKm: number | null;
}

export function distanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function bearingDeg(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const λ1 = toRad(lng1);
  const λ2 = toRad(lng2);
  const y = Math.sin(λ2 - λ1) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(λ2 - λ1);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function compassFromBearing(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8] ?? "N";
}

export function scoreMatch(volunteer: Profile, task: Task): MatchScore {
  // Skill score (0..100)
  const taskSkills = (task.skills ?? []).map((s) => s.toLowerCase().trim());
  const vSkills = (volunteer.skills ?? []).map((s) => s.toLowerCase().trim());
  const matchingSkills = taskSkills.filter((s) => vSkills.includes(s));
  const skillScore =
    taskSkills.length === 0
      ? 70
      : Math.round((matchingSkills.length / taskSkills.length) * 100);

  // Location score (0..100). 0km => 100, decay over 50km.
  let dist: number | null = null;
  let locationScore = 50;
  if (
    typeof volunteer.lat === "number" &&
    typeof volunteer.lng === "number" &&
    typeof task.lat === "number" &&
    typeof task.lng === "number"
  ) {
    dist = distanceKm(volunteer.lat, volunteer.lng, task.lat, task.lng);
    locationScore = Math.max(0, Math.round(100 - (dist / 50) * 100));
  }

  // Availability score (0..100)
  const availabilityScore =
    volunteer.availability === "available"
      ? 100
      : volunteer.availability === "busy"
        ? 40
        : 0;

  const score = Math.round(
    skillScore * 0.5 + locationScore * 0.3 + availabilityScore * 0.2,
  );

  return {
    score,
    skillScore,
    locationScore,
    availabilityScore,
    matchingSkills: matchingSkills.map(
      (s) =>
        (volunteer.skills ?? []).find((vs) => vs.toLowerCase().trim() === s) ??
        s,
    ),
    distanceKm: dist,
  };
}

export function rankVolunteers(
  task: Task,
  volunteers: Profile[],
): Array<{ volunteer: Profile } & MatchScore> {
  return volunteers
    .map((v) => ({ volunteer: v, ...scoreMatch(v, task) }))
    .sort((a, b) => b.score - a.score);
}
