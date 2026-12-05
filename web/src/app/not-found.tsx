import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { NotFoundContent } from "@/components/sections/NotFoundContent";

// Every 404 (unknown URLs and notFound() anywhere, admin included) renders
// here, inside the root layout only, so it brings its own header and footer.
// The admin's 404 looks exactly like any other, so /admin isn't revealed.

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header />
      <main id="main-content">
        <NotFoundContent />
      </main>
      <Footer />
      <MotionRoot />
    </>
  );
}
