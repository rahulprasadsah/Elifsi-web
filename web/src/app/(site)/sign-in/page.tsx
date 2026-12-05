import type { Metadata } from "next";
import { SignInForm } from "@/components/forms/SignInForm";
import { Annotation, Breadcrumbs } from "@/components/sections/PageBlocks";
import { SplitHeading } from "@/components/motion/text";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Elifsi account to apply for roles.",
  robots: { index: false },
};

export default function SignInPage() {
  return (
    <section className="section">
      <div className="frame" id="sign-in-root">
        <div className="auth-shell">
          <Breadcrumbs items={[{ label: "Sign In" }]} />
          <Annotation idx="00">Account Access</Annotation>
          <SplitHeading as="h1" className="page-title" style={{ marginTop: 16, fontSize: "clamp(2.2rem, 4.2vw, 3.2rem)" }}>
            Sign in to Elifsi.
          </SplitHeading>
          <p style={{ marginTop: 14, color: "var(--neutral)" }}>
            An Elifsi account verifies candidates on Careers Apply and unlocks the team admin workspace for authorized
            engineers.
          </p>
          <SignInForm />
        </div>
      </div>
    </section>
  );
}
