"use client";

import { startTransition, useActionState } from "react";
import { saveApplicationNotes, setApplicationStatus, type FormState } from "@/app/admin/actions";
import { APPLICATION_STATUSES, STATUS_LABELS, type ApplicationStatus } from "@/lib/admin/application-status";

function Flash({ state }: { state: FormState }) {
  if (!state?.message) return null;
  return (
    <p className={state.ok ? "admin-flash ok" : "admin-flash err"} role={state.ok ? "status" : "alert"} style={{ margin: "12px 0 0" }}>
      {state.message}
    </p>
  );
}

/** Submit through onSubmit so React doesn't reset the fields (React 19 resets after form actions). */
function submitWith(action: (fd: FormData) => void) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };
}

export function ApplicationStatusForm({ id, status }: { id: string; status: ApplicationStatus }) {
  const [state, action, pending] = useActionState<FormState, FormData>(setApplicationStatus, null);
  return (
    <form onSubmit={submitWith(action)}>
      <input type="hidden" name="id" value={id} />
      <label htmlFor="app-status" className="mono-label">
        Pipeline status
      </label>
      <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }} className="field">
        <select id="app-status" name="status" defaultValue={status} style={{ maxWidth: 240 }}>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-crimson" disabled={pending}>
          {pending ? "Updating…" : "Update status"}
        </button>
      </div>
      <Flash state={state} />
    </form>
  );
}

export function ApplicationNotesForm({ id, notes }: { id: string; notes: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveApplicationNotes, null);
  return (
    <form onSubmit={submitWith(action)} className="field">
      <input type="hidden" name="id" value={id} />
      <label htmlFor="app-notes">Private notes (never shown to the applicant)</label>
      <textarea id="app-notes" name="adminNotes" rows={6} maxLength={10000} defaultValue={notes} />
      <button type="submit" className="btn-outline" disabled={pending} style={{ marginTop: 10 }}>
        {pending ? "Saving…" : "Save notes"}
      </button>
      <Flash state={state} />
    </form>
  );
}
