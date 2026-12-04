// Public pages. The shared header and footer are added here in Phase 1.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <main id="main-content">{children}</main>
    </>
  );
}
