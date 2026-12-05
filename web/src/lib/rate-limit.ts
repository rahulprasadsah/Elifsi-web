import "server-only";

import { createHash } from "node:crypto";
import { Timestamp } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";

// Fixed-window rate limits in Firestore `rateLimits/{key}` (DATA-MODEL §1).
// Visitor IPs are never stored: only a salted SHA-256 hash. Old docs are
// removed by a Firestore TTL policy on `expiresAt` (set up at launch).

export function hashIp(ip: string, salt = process.env.RATE_LIMIT_SALT ?? ""): string {
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/** The visitor's IP as Vercel reports it (first x-forwarded-for entry), or "unknown". */
export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip")?.trim() || "unknown";
}

export type WindowState = { count: number; windowStartMs: number };

/** Pure: the next state of a fixed window, and whether this hit is allowed. */
export function nextWindow(prev: WindowState | null, limit: number, windowMs: number, now = Date.now()) {
  const fresh = !prev || now - prev.windowStartMs >= windowMs;
  const state: WindowState = fresh ? { count: 1, windowStartMs: now } : { count: prev.count + 1, windowStartMs: prev.windowStartMs };
  return { allowed: state.count <= limit, state };
}

/** Count one hit against `key`; false when over the limit. Atomic (transaction). */
export async function hitRateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const db = adminDb();
  const ref = db.collection("rateLimits").doc(key);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const prev = snap.exists
      ? { count: Number(snap.get("count") ?? 0), windowStartMs: (snap.get("windowStart") as Timestamp | undefined)?.toMillis() ?? 0 }
      : null;
    const { allowed, state } = nextWindow(prev, limit, windowMs);
    // Don't keep counting past the limit: the window simply runs out.
    if (allowed || !prev) {
      tx.set(ref, {
        count: state.count,
        windowStart: Timestamp.fromMillis(state.windowStartMs),
        expiresAt: Timestamp.fromMillis(state.windowStartMs + windowMs),
      });
    }
    return allowed;
  });
}
