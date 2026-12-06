import type { Vec2 } from "../types";
import { imageToWorld } from "./mapMath";

function record(value: unknown): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Expected a geometry object.");
  }
  return value as Record<string, unknown>;
}

function numbers(value: unknown, length: number): number[] {
  if (!Array.isArray(value) || value.length !== length || !value.every(Number.isFinite)) {
    throw new Error("Invalid geometry dimensions or transform.");
  }
  return value;
}

function surfaces(value: unknown) {
  if (!Array.isArray(value)) throw new Error("Expected a geometry array.");
  return value.map((item) => {
    const surface = record(item);
    const story = surface.story ?? 0;
    if (!Number.isInteger(story)) throw new Error("Invalid story number.");
    return { surface, story };
  });
}

export function openPlanWalls(input: unknown, floorNumber: number, north: number): Vec2[][] {
  const plan = record(input);
  if (plan.openplanHandoffVersion !== 1 || !Number.isFinite(north)) {
    throw new Error("Expected OpenPlan3D interchange version 1 and a valid orientation.");
  }
  const walls = new Map<string, { segments: [number, number][]; point: (offset: number) => Vec2 }>();
  for (const { surface, story } of surfaces(plan.walls)) {
    if (story !== floorNumber) continue;
    const { identifier } = surface;
    const [length] = numbers(surface.dimensions, 3);
    const transform = numbers(surface.transform, 16);
    const directionLength = Math.hypot(transform[0], transform[2]);
    if (typeof identifier !== "string" || !identifier || walls.has(identifier) ||
        length <= 0 || Math.abs(directionLength - 1) > 0.001) {
      throw new Error("Invalid wall geometry or identifier.");
    }
    const point = (offset: number) => imageToWorld(
      transform[12] + offset * transform[0],
      transform[14] + offset * transform[2],
      { origin_px: [0, 0], scale_m_per_px: 1, north_deg: north },
    );
    walls.set(identifier, { segments: [[-length / 2, length / 2]], point });
  }
  if (!walls.size) throw new Error("No walls on the selected story.");

  for (const key of ["doors", "openings"]) {
    for (const { surface, story } of surfaces(plan[key] ?? [])) {
      if (story !== floorNumber) continue;
      const wall = typeof surface.parentIdentifier === "string" && walls.get(surface.parentIdentifier);
      const [width] = numbers(surface.dimensions, 3);
      const transform = numbers(surface.transform, 16);
      if (!wall || width <= 0) throw new Error("Invalid doorway or missing parent wall.");
      // Version 1 stores each doorway center in the same coordinate system as its wall.
      const [cx, cy] = wall.point(0);
      const [dx, dy] = wall.point(1);
      const [x, y] = imageToWorld(transform[12], transform[14], {
        origin_px: [0, 0], scale_m_per_px: 1, north_deg: north,
      });
      const offset = (x - cx) * (dx - cx) + (y - cy) * (dy - cy);
      const left = offset - width / 2;
      const right = offset + width / 2;
      wall.segments = wall.segments.flatMap(([start, end]) => {
        if (right <= start || left >= end) return [[start, end]];
        const remaining: [number, number][] = [];
        if (left > start) remaining.push([start, left]);
        if (right < end) remaining.push([right, end]);
        return remaining;
      });
    }
  }
  const result = Array.from(walls.values()).flatMap(({ segments, point }) =>
    segments.filter(([a, b]) => b - a >= 0.01).map(([a, b]) => [point(a), point(b)]),
  );
  if (!result.length || result.some((line) => line.some((point) => !point.every(Number.isFinite)))) {
    throw new Error("No usable wall segments.");
  }
  return result;
}
