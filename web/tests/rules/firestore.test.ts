import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { deleteDoc, doc, getDoc, getDocs, collection, query, setDoc, updateDoc, where } from "firebase/firestore";

// firestore.rules (docs/DATA-MODEL.md §4): anonymous, owner, other user and
// admin, for every collection. Runs against the emulator, never elifsi-np.

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-elifsi-rules",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});
afterAll(() => env?.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "users/alice"), { email: "alice@example.com" });
    await setDoc(doc(db, "jobs/open-role"), { title: "Open", status: "open" });
    await setDoc(doc(db, "jobs/draft-role"), { title: "Draft", status: "draft" });
    await setDoc(doc(db, "applications/a1"), { uid: "alice", name: "Alice", status: "new" });
    await setDoc(doc(db, "inquiries/i1"), { name: "Visitor", status: "new" });
    await setDoc(doc(db, "articles/live"), { title: "Live", status: "published" });
    await setDoc(doc(db, "articles/wip"), { title: "WIP", status: "draft" });
    await setDoc(doc(db, "rateLimits/contact:x"), { count: 1 });
    await setDoc(doc(db, "secrets/x"), { a: 1 });
  });
});

const anon = () => env.unauthenticatedContext().firestore();
const alice = () => env.authenticatedContext("alice", { email: "alice@example.com" }).firestore();
const bob = () => env.authenticatedContext("bob", { email: "bob@example.com" }).firestore();
const admin = () => env.authenticatedContext("boss", { email: "boss@example.com", admin: true }).firestore();
const fakeAdmin = () => env.authenticatedContext("mallory", { admin: "true" }).firestore();

describe("users", () => {
  it("owner and admin can read; others can't", async () => {
    await assertSucceeds(getDoc(doc(alice(), "users/alice")));
    await assertSucceeds(getDoc(doc(admin(), "users/alice")));
    await assertFails(getDoc(doc(bob(), "users/alice")));
    await assertFails(getDoc(doc(anon(), "users/alice")));
  });
  it("nobody writes from the client, not even the owner or an admin", async () => {
    await assertFails(setDoc(doc(alice(), "users/alice"), { email: "x" }));
    await assertFails(updateDoc(doc(admin(), "users/alice"), { email: "x" }));
  });
});

describe("jobs", () => {
  it("anyone reads open jobs; only admins read drafts", async () => {
    await assertSucceeds(getDoc(doc(anon(), "jobs/open-role")));
    await assertFails(getDoc(doc(anon(), "jobs/draft-role")));
    await assertFails(getDoc(doc(alice(), "jobs/draft-role")));
    await assertSucceeds(getDoc(doc(admin(), "jobs/draft-role")));
  });
  it("anyone can list open jobs, but not all jobs", async () => {
    await assertSucceeds(getDocs(query(collection(anon(), "jobs"), where("status", "==", "open"))));
    await assertFails(getDocs(collection(anon(), "jobs")));
  });
  it("only admins write", async () => {
    await assertFails(setDoc(doc(alice(), "jobs/new"), { title: "x", status: "open" }));
    await assertFails(updateDoc(doc(fakeAdmin(), "jobs/open-role"), { status: "closed" }));
    await assertSucceeds(setDoc(doc(admin(), "jobs/new"), { title: "x", status: "draft" }));
    await assertSucceeds(deleteDoc(doc(admin(), "jobs/open-role")));
  });
});

describe("applications", () => {
  it("the applicant and admins read; nobody else", async () => {
    await assertSucceeds(getDoc(doc(alice(), "applications/a1")));
    await assertSucceeds(getDoc(doc(admin(), "applications/a1")));
    await assertFails(getDoc(doc(bob(), "applications/a1")));
    await assertFails(getDoc(doc(anon(), "applications/a1")));
  });
  it("can only be created and deleted by the server", async () => {
    await assertFails(setDoc(doc(alice(), "applications/a2"), { uid: "alice", status: "new" }));
    await assertFails(setDoc(doc(admin(), "applications/a3"), { uid: "x" }));
    await assertFails(deleteDoc(doc(admin(), "applications/a1")));
  });
  it("only admins update (the applicant can't change their status)", async () => {
    await assertFails(updateDoc(doc(alice(), "applications/a1"), { status: "hired" }));
    await assertSucceeds(updateDoc(doc(admin(), "applications/a1"), { status: "reviewing" }));
  });
});

describe("inquiries", () => {
  it("only admins read and update; nobody creates or deletes from the client", async () => {
    await assertFails(getDoc(doc(anon(), "inquiries/i1")));
    await assertFails(getDoc(doc(alice(), "inquiries/i1")));
    await assertSucceeds(getDoc(doc(admin(), "inquiries/i1")));
    await assertSucceeds(updateDoc(doc(admin(), "inquiries/i1"), { status: "replied" }));
    await assertFails(setDoc(doc(anon(), "inquiries/i2"), { name: "spam" }));
    await assertFails(deleteDoc(doc(admin(), "inquiries/i1")));
  });
});

describe("articles", () => {
  it("anyone reads published; only admins read drafts and write", async () => {
    await assertSucceeds(getDoc(doc(anon(), "articles/live")));
    await assertFails(getDoc(doc(anon(), "articles/wip")));
    await assertSucceeds(getDoc(doc(admin(), "articles/wip")));
    await assertFails(setDoc(doc(alice(), "articles/x"), { title: "x", status: "published" }));
    await assertSucceeds(setDoc(doc(admin(), "articles/x"), { title: "x", status: "draft" }));
  });
});

describe("rateLimits and anything else", () => {
  it("are closed to every client", async () => {
    await assertFails(getDoc(doc(admin(), "rateLimits/contact:x")));
    await assertFails(setDoc(doc(anon(), "rateLimits/contact:y"), { count: 0 }));
    await assertFails(getDoc(doc(admin(), "secrets/x")));
    await assertFails(setDoc(doc(admin(), "secrets/y"), { a: 1 }));
  });
});
