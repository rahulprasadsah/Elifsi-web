import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { deleteObject, getBytes, ref, uploadBytes } from "firebase/storage";

// storage.rules (docs/DATA-MODEL.md §5): CVs private to their owner and
// admins; type and size enforced on upload; no overwrite or delete.

let env: RulesTestEnvironment;
const PDF = "application/pdf";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const small = new Uint8Array([37, 80, 68, 70, 45]); // "%PDF-"

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-elifsi-rules",
    storage: { rules: readFileSync("storage.rules", "utf8") },
  });
});
afterAll(() => env?.cleanup());

beforeEach(async () => {
  await env.clearStorage();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await uploadBytes(ref(ctx.storage(), "cvs/alice/up1/cv.pdf"), small, { contentType: PDF });
    await uploadBytes(ref(ctx.storage(), "articles/note/cover.jpg"), small, { contentType: "image/jpeg" });
    await uploadBytes(ref(ctx.storage(), "private/x.txt"), small, { contentType: "text/plain" });
  });
});

const storage = (who: "anon" | "alice" | "bob" | "admin") =>
  who === "anon"
    ? env.unauthenticatedContext().storage()
    : env.authenticatedContext(who === "admin" ? "boss" : who, who === "admin" ? { admin: true } : {}).storage();

describe("CVs", () => {
  it("the owner can upload a PDF or DOCX under their own folder", async () => {
    await assertSucceeds(uploadBytes(ref(storage("alice"), "cvs/alice/up2/cv.pdf"), small, { contentType: PDF }));
    await assertSucceeds(uploadBytes(ref(storage("alice"), "cvs/alice/up3/cv.docx"), small, { contentType: DOCX }));
  });
  it("nobody uploads into someone else's folder, or without signing in", async () => {
    await assertFails(uploadBytes(ref(storage("bob"), "cvs/alice/up4/cv.pdf"), small, { contentType: PDF }));
    await assertFails(uploadBytes(ref(storage("anon"), "cvs/alice/up5/cv.pdf"), small, { contentType: PDF }));
  });
  it("rejects other file types and files over 5 MB", async () => {
    await assertFails(uploadBytes(ref(storage("alice"), "cvs/alice/up6/cv.html"), small, { contentType: "text/html" }));
    await assertFails(uploadBytes(ref(storage("alice"), "cvs/alice/up7/cv.png"), small, { contentType: "image/png" }));
    const big = new Uint8Array(5 * 1024 * 1024 + 1);
    await assertFails(uploadBytes(ref(storage("alice"), "cvs/alice/up8/cv.pdf"), big, { contentType: PDF }));
  });
  it("can't be overwritten or deleted, even by the owner", async () => {
    await assertFails(uploadBytes(ref(storage("alice"), "cvs/alice/up1/cv.pdf"), small, { contentType: PDF }));
    await assertFails(deleteObject(ref(storage("alice"), "cvs/alice/up1/cv.pdf")));
  });
  it("only the owner and admins can read", async () => {
    await assertSucceeds(getBytes(ref(storage("alice"), "cvs/alice/up1/cv.pdf")));
    await assertSucceeds(getBytes(ref(storage("admin"), "cvs/alice/up1/cv.pdf")));
    await assertFails(getBytes(ref(storage("bob"), "cvs/alice/up1/cv.pdf")));
    await assertFails(getBytes(ref(storage("anon"), "cvs/alice/up1/cv.pdf")));
  });
});

describe("article images and everything else", () => {
  it("article images are public; only admins upload images up to 2 MB", async () => {
    await assertSucceeds(getBytes(ref(storage("anon"), "articles/note/cover.jpg")));
    await assertFails(uploadBytes(ref(storage("alice"), "articles/note/x.jpg"), small, { contentType: "image/jpeg" }));
    await assertSucceeds(uploadBytes(ref(storage("admin"), "articles/note/x.jpg"), small, { contentType: "image/jpeg" }));
    await assertFails(uploadBytes(ref(storage("admin"), "articles/note/x.pdf"), small, { contentType: PDF }));
  });
  it("any other path is closed", async () => {
    await assertFails(getBytes(ref(storage("admin"), "private/x.txt")));
    await assertFails(uploadBytes(ref(storage("admin"), "private/y.txt"), small, { contentType: "text/plain" }));
  });
});
