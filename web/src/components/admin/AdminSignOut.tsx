"use client";

import { signOutEverywhere } from "@/lib/auth-client";

export function AdminSignOut() {
  return (
    <button type="button" className="btn-outline" onClick={() => void signOutEverywhere()}>
      Sign out
    </button>
  );
}
