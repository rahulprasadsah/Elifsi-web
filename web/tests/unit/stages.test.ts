import { describe, expect, it } from "vitest";
import { isEnquiryType } from "@/lib/data/contact";
import { audiences } from "@/lib/data/audiences";
import { services } from "@/lib/data/services";
import { codeArticles } from "@/lib/data/articles";
import { stageCards } from "@/lib/data/home";

// Every ?stage= link must pre-select a real option on the contact form.
describe("contact ?stage= values", () => {
  it("are all valid enquiry types", () => {
    const stages = [
      ...services.map((s) => s.cta.stage),
      ...audiences.map((a) => a.cta.stage),
      ...codeArticles.flatMap((a) => [a.inlineCta?.stage, a.closingCta?.stage]),
      ...stageCards.map((c) => c.stage),
      "evrry",
      "evrry-partner",
    ].filter((s): s is string => Boolean(s));
    expect(stages.filter((s) => !isEnquiryType(s))).toEqual([]);
  });
});
