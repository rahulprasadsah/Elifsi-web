import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/forms/SignInForm";
import { Annotation, Breadcrumbs } from "@/components/sections/PageBlocks";
import { SplitHeading } from "@/components/motion/text";
import { getCurrentUser } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/redirect";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({ title: "Sign In", description: "Sign in to your Elifsi account to apply for roles.", path: "/sign-in" }),
  robots: { index: false },
};

// Dynamic: reads the session cookie. A visitor who is already signed in goes
// straight on to ?redirect= (or home).
export default async function SignInPage(props: PageProps<"/sign-in">) {
  const { redirect: raw } = await props.searchParams;
  const redirectTo = typeof raw === "string" && raw ? safeRedirectPath(raw) : null;
  if (await getCurrentUser()) redirect(redirectTo ?? "/");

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
          <SignInForm redirectTo={redirectTo} />
        </div>
      </div>
    </section>
  );
}
