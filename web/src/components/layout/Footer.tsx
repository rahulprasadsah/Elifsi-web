import Image from "next/image";
import Link from "next/link";
import { WithArrow } from "@/components/motion/text";
import { footerColumns, socialLinks } from "@/lib/data/navigation";
import { siteConfig } from "@/lib/site-config";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="brand" aria-label="Elifsi Technologies Home">
              <Image src="/assets/elifsi-logo.png" alt="Elifsi Technologies" width={1048} height={239} sizes="132px" />
            </Link>
            <p className="footer-desc">
              End-to-end software engineering partner for individuals, startups, SMBs, agencies, governments, and
              enterprise teams worldwide building digital products, AI systems, automation, and custom software.
            </p>
            <p className="footer-tagline">Build • Innovate • Scale</p>
            <div style={{ marginTop: 20 }}>
              <Link className="pill-btn" href="/contact">
                <WithArrow>Speak to our engineers</WithArrow>
              </Link>
            </div>
            <div className="footer-connect">
              <p className="footer-connect-title">Connect with us</p>
              <div className="social-row">
                <a className="social-box" href={socialLinks.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M6.5 8.5H3.2V21h3.3V8.5ZM4.85 3A1.93 1.93 0 1 0 4.85 6.86 1.93 1.93 0 0 0 4.85 3ZM21 13.83c0-3.77-2-5.52-4.69-5.52-2.16 0-3.13 1.19-3.67 2.02V8.5H9.34V21h3.3v-6.19c0-1.63.31-3.2 2.33-3.2 1.99 0 2.02 1.86 2.02 3.3V21h3.3v-7.17Z" />
                  </svg>
                </a>
                <a className="social-box" href={socialLinks.x} target="_blank" rel="noreferrer" aria-label="X">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.89-7.14L5.82 22H2.7l7.24-8.27L2.3 2h6.4l4.42 6.5L18.9 2Zm-1.1 18h1.73L7.76 3.9H5.9L17.8 20Z" />
                  </svg>
                </a>
                <a className="social-box" href={socialLinks.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
                <a className="social-box" href={`mailto:${siteConfig.email}`} aria-label="Email">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m4 7 8 6 8-6" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {footerColumns.map((col) => (
            <div className="footer-col" key={col.title}>
              <h4>{col.title}</h4>
              <ul>
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <p style={{ margin: 0 }}>© {new Date().getFullYear()} {siteConfig.legalName}. All rights reserved.</p>
          <div className="footer-legal">
            <span>{siteConfig.location}</span>
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
