// Site navigation shared by the header and footer. Routes follow docs/PAGE-MAP.md.

export type NavLink = { href: string; label: string };

export const serviceLinks: NavLink[] = [
  { href: "/services/web-mobile", label: "Web & Mobile Applications" },
  { href: "/services/ai-systems", label: "AI Systems & Copilots" },
  { href: "/services/automation", label: "Workflow Automation" },
  { href: "/services/squads", label: "Dedicated Full-Stack Squads" },
  { href: "/services/maintenance", label: "Maintenance & Support" },
];

export const audienceLinks: NavLink[] = [
  { href: "/who-we-build-for/individuals", label: "Individual Builders & Creators" },
  { href: "/who-we-build-for/startups", label: "Startups & Founders" },
  { href: "/who-we-build-for/smbs", label: "SMBs & Growing Teams" },
  { href: "/who-we-build-for/agencies", label: "Agencies & Tech Partners" },
  { href: "/who-we-build-for/enterprise", label: "Enterprise Brands" },
  { href: "/who-we-build-for/governments", label: "Governments & Institutions" },
];

export const productLinks = [
  { href: "/products/evrry", name: "Evrry", blurb: "AI concierge super app for food, groceries & chat" },
];

// Plain links after the three dropdowns.
export const mainLinks: NavLink[] = [
  { href: "/process", label: "Process" },
  { href: "/insights", label: "Insights" },
  { href: "/careers", label: "Careers" },
  { href: "/company", label: "Company" },
  { href: "/contact", label: "Contact" },
];

export const mobileLinks: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/who-we-build-for", label: "Who We Build For" },
  { href: "/products/evrry", label: "Products · Evrry" },
  ...mainLinks,
];

export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: "Company",
    links: [
      { href: "/company", label: "About" },
      { href: "/products/evrry", label: "Evrry · our product" },
      { href: "/process", label: "Process" },
      { href: "/insights", label: "Insights" },
      { href: "/careers", label: "Careers" },
      { href: "/contact", label: "Contact" },
      { href: "/sign-in", label: "Sign In" },
    ],
  },
  {
    title: "Services",
    links: [
      { href: "/services/web-mobile", label: "Web & Mobile Apps" },
      { href: "/services/ai-systems", label: "AI Systems & Copilots" },
      { href: "/services/automation", label: "Workflow Automation" },
      { href: "/services/squads", label: "Full-Stack Squads" },
      { href: "/services/maintenance", label: "Maintenance & Support" },
    ],
  },
  {
    title: "Partners",
    links: [
      { href: "/who-we-build-for/individuals", label: "Individual Builders" },
      { href: "/who-we-build-for/startups", label: "Startups & Founders" },
      { href: "/who-we-build-for/smbs", label: "SMBs & Teams" },
      { href: "/who-we-build-for/agencies", label: "Agencies & Partners" },
      { href: "/who-we-build-for/enterprise", label: "Enterprise Brands" },
      { href: "/who-we-build-for/governments", label: "Governments & Institutions" },
    ],
  },
];

export const socialLinks = {
  linkedin: "https://www.linkedin.com/company/elifsi",
  x: "https://x.com/elifsi_tech",
  instagram: "https://www.instagram.com/elifsitechnologies/",
};
