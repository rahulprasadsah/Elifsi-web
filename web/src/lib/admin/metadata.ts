import "server-only";

import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";

// Admin page titles must not reveal that /admin exists: page metadata is
// resolved separately from the layout's requireAdmin(), so a fixed title would
// show "… — Elifsi Admin" on the 404 that non-admins get. Everyone but an
// admin gets the normal 404 title. getCurrentUser() is cached per request.

const NOT_FOUND: Metadata = { title: { absolute: "Page not found — Elifsi Technologies" }, robots: { index: false, follow: true } };

export async function adminMetadata(title: string): Promise<Metadata> {
  const user = await getCurrentUser();
  return user?.admin ? { title: { absolute: `${title} — Elifsi Admin` }, robots: { index: false, follow: false } } : NOT_FOUND;
}
