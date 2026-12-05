import Link from "next/link";
import { Idx, SplitHeading, WithArrow } from "@/components/motion/text";
import { HeroSchematic } from "@/components/sections/HeroSchematic";
import { HeroVisual } from "@/components/sections/HeroVisual";
import { IndexStrip } from "@/components/sections/IndexStrip";
import { StepRail } from "@/components/sections/StepRail";
import { Photo } from "@/components/ui/Photo";
import { getArticles } from "@/lib/cms/articles";
import { audienceTiles, disciplines, heroIndex, methodSteps, stageCards } from "@/lib/data/home";
import { siteConfig } from "@/lib/site-config";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: siteConfig.title, absoluteTitle: true, description: siteConfig.description, path: "/" });

// "Engineering Notes" lists CMS articles: rebuilt every 5 minutes and on admin saves.
export const revalidate = 300;

export default async function HomePage() {
  const articles = await getArticles();
  return (
    <>
      {/* HERO: meta bar, headline, stack diagram, index strip */}
      <section className="hero-stage">
        <div className="container">
          <div className="hero-meta-bar">
            <span>{siteConfig.legalName}</span>
            <span>Building Software · Creating Possibilities</span>
            <span>Janakpur, Nepal · Worldwide</span>
          </div>

          <div className="hero-center">
            <SplitHeading as="h1">Engineering software that scales with you.</SplitHeading>
            <p className="lead">{siteConfig.description}</p>
            <div className="cta-group">
              <Link className="pill-btn pill-lg" href="/contact">
                <WithArrow>Start a Project</WithArrow>
              </Link>
              <Link className="link-btn" href="/services">
                <WithArrow arrow="›">Explore capabilities</WithArrow>
              </Link>
            </div>
            <p className="hero-ip-note">
              Architecture discovery is complimentary. You retain full source-code and IP ownership on delivery.
            </p>

            <HeroVisual>
              <HeroSchematic />
            </HeroVisual>

            <IndexStrip items={heroIndex} />
          </div>
        </div>
      </section>

      {/* 01. FIVE CORE DISCIPLINES: one grid, whole card clickable */}
      <section className="disc-stage" id="disciplines">
        <div className="container disc-shell">
          <div className="disc-head">
            <div>
              <p className="eyebrow">
                <Idx>01</Idx> Five Core Disciplines
              </p>
              <SplitHeading className="display-section" style={{ marginTop: 10 }}>
                Every layer. Under one roof.
              </SplitHeading>
            </div>
          </div>

          <div className="disc-grid">
            {disciplines.map((d, i) => (
              <article className="disc" data-index={i} key={d.href}>
                <figure className="disc-media">
                  <Photo className="disc-photo" id={d.photo} sizes="(min-width: 900px) 60vw, 100vw" />
                </figure>
                <div className="disc-body">
                  <span className="disc-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="mono-kicker">{d.kicker}</span>
                  <h3>{d.title}</h3>
                  <p>{d.text}</p>
                  <div className="disc-chips">
                    {d.chips.map((c) => (
                      <span key={c}>{c}</span>
                    ))}
                  </div>
                  <Link className="link-btn" href={d.href}>
                    <WithArrow>Read full capability</WithArrow>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 02. POSITION + "WHERE ARE YOU TODAY?" */}
      <section className="band">
        <div className="container">
          <div className="grid-12">
            <div className="col-4">
              <span className="annotation">
                <Idx>02</Idx> Position
              </span>
              <SplitHeading className="display-section" style={{ marginTop: 12, fontSize: "clamp(2rem, 3.6vw, 2.9rem)" }}>
                One team. Zero broken handoffs.
              </SplitHeading>
            </div>
            <div className="col-8">
              <p className="position-statement">
                Interface shortcuts taken early become scaling bottlenecks at launch. Elifsi recruits and leads
                full-stack software engineers in-house so design, APIs, databases, AI, and SEO evolve inside one
                accountable team.
              </p>
            </div>
          </div>

          <div className="matrix-block">
            <SplitHeading as="h3" className="matrix-title">
              Where are you today?
            </SplitHeading>
            <div className="matrix-cards">
              {stageCards.map((c) => (
                <Link className="matrix-card" href={`/contact?stage=${c.stage}`} key={c.stage}>
                  <div>
                    <h3>{c.title}</h3>
                    <p>{c.text}</p>
                  </div>
                  <span className="matrix-cta">
                    <WithArrow>{c.cta}</WithArrow>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 03. WHO WE BUILD FOR: audience tiles */}
      <section className="band band-soft" id="audiences">
        <div className="container">
          <div className="section-top">
            <div>
              <p className="eyebrow">
                <Idx>03</Idx> Who We Build For
              </p>
              <SplitHeading className="display-section" style={{ marginTop: 10 }}>
                From solo builders to governments.
              </SplitHeading>
            </div>
            <Link className="link-btn" href="/who-we-build-for">
              <WithArrow arrow="›">Explore all 6 tracks</WithArrow>
            </Link>
          </div>

          <div className="bento-grid">
            {audienceTiles.map((t) => {
              const text = (
                <>
                  <span className="mono-kicker">{t.kicker}</span>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                </>
              );
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  className={t.variant ? `bento-card bento-${t.variant}` : "bento-card"}
                >
                  <Photo className="bento-bg" id={t.photo} sizes="(min-width: 768px) 50vw, 100vw" />
                  {t.variant ? <div className="bento-content">{text}</div> : text}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04. OUR PRODUCT: EVRRY */}
      <section className="band ev-home" id="evrry">
        <div className="container grid-12 ev-home-grid">
          <div className="col-5">
            <p className="eyebrow">
              <Idx>04</Idx> Our Product
            </p>
            <SplitHeading className="display-section" style={{ marginTop: 10 }}>
              Meet Evrry. Just say what you want.
            </SplitHeading>
          </div>
          <div className="col-7">
            <p className="ev-home-lead">
              Evrry is our own AI-first super app. Its AI concierge asks what you&rsquo;re in the mood for and what
              you want to spend, then builds the cart for you. It starts with food and grocery delivery, with chat,
              calls and simple payments built in.
            </p>
            <ul className="ev-ticks">
              <li>Order food and groceries by conversation</li>
              <li>You confirm every cart before paying</li>
              <li>Chat and call friends, shops and riders in one app</li>
            </ul>
            <div className="cta-group" style={{ justifyContent: "flex-start" }}>
              <Link className="pill-btn pill-lg" href="/products/evrry">
                <WithArrow>Explore Evrry</WithArrow>
              </Link>
              <Link className="link-btn" href="/contact?stage=evrry">
                <WithArrow arrow="›">Get early access</WithArrow>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 05. METHOD: 8-step rail */}
      <section className="band" id="process">
        <div className="container">
          <div className="section-top">
            <div>
              <p className="eyebrow">
                <Idx>05</Idx> Method
              </p>
              <SplitHeading className="display-section" style={{ marginTop: 10 }}>
                8 steps from brief to production.
              </SplitHeading>
            </div>
            <Link className="link-btn" href="/process">
              <WithArrow arrow="›">The full process</WithArrow>
            </Link>
          </div>
          <StepRail steps={methodSteps} />
        </div>
      </section>

      {/* 06. ENGINEERING NOTES: latest 4 articles */}
      <section className="band band-soft" id="insights">
        <div className="container">
          <div className="section-top">
            <div>
              <p className="eyebrow">
                <Idx>06</Idx> Engineering Notes
              </p>
              <SplitHeading className="display-section" style={{ marginTop: 10 }}>
                Guides from our engineers.
              </SplitHeading>
            </div>
            <Link className="link-btn" href="/insights">
              <WithArrow arrow="›">All insights</WithArrow>
            </Link>
          </div>

          <div className="readings-grid">
            {articles.slice(0, 4).map((a) => (
              <Link className="reading-card" href={`/insights/${a.slug}`} key={a.slug}>
                <div>
                  <span className="mono-kicker">
                    {a.category} · {a.readMinutes} min read
                  </span>
                  <h3 className="reading-title">{a.title}</h3>
                  <p className="reading-summary">{a.summary}</p>
                </div>
                <span className="matrix-cta">
                  <WithArrow>Read note</WithArrow>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 07. CLOSING ENQUIRIES */}
      <section className="band" id="contact">
        <div className="container hero-center" style={{ maxWidth: 780 }}>
          <p className="eyebrow">
            <Idx>07</Idx> Enquiries
          </p>
          <SplitHeading className="display-section" style={{ marginTop: 12, fontSize: "clamp(2.5rem, 5.5vw, 4.4rem)" }}>
            Tell us what you need built.
          </SplitHeading>
          <p className="lead">
            Send your product idea, technical spec, or automation goal. We scope the cleanest architecture and assign
            an in-house full-stack engineering team to build and ship it.
          </p>
          <div className="cta-group">
            <Link className="pill-btn pill-lg" href="/contact">
              <WithArrow>Send Your Project Brief</WithArrow>
            </Link>
            <Link className="link-btn" href="/process">
              <WithArrow arrow="›">See how we deliver</WithArrow>
            </Link>
          </div>
          <p
            className="hero-ip-note"
            style={{ fontFamily: "var(--mono)", letterSpacing: "0.12em", textTransform: "uppercase", marginTop: 28 }}
          >
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a> · Janakpur, Nepal
          </p>
        </div>
      </section>
    </>
  );
}
