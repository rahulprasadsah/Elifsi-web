import type { Metadata } from "next";
import Link from "next/link";
import { SplitHeading, WithArrow, Idx } from "@/components/motion/text";
import { EvrryChat, type ChatMessage } from "@/components/sections/EvrryChat";
import { Annotation, Breadcrumbs } from "@/components/sections/PageBlocks";
import { pageMetadata } from "@/lib/seo";

const lead =
  "Evrry is an AI-first super app built by Elifsi. Its AI concierge turns “something spicy for two, under Rs 1,000” into a ready cart from the right restaurant or store, starting with food and grocery delivery, with chat, calls and simple payments built in.";

export const metadata: Metadata = {
  ...pageMetadata({ title: "Evrry — AI Concierge Super App by Elifsi Technologies", absoluteTitle: true, description: lead, path: "/products/evrry" }),
};

const chat: ChatMessage[] = [
  { from: "user", content: "Something spicy for dinner, two of us, under Rs 1,000." },
  { from: "ai", content: "Nice. Any preferences? Veg only, no beef, or a cuisine you’re craving?" },
  { from: "user", content: "Chicken’s fine. Nepali or Indian." },
  {
    from: "ai",
    card: true,
    content: (
      <>
        <span className="ev-card-kicker">3 matches nearby · best fit</span>
        <span className="ev-line">
          <span>Chicken jhol momo × 2</span>
          <b>Rs 640</b>
        </span>
        <span className="ev-line">
          <span>Chilli chicken</span>
          <b>Rs 300</b>
        </span>
        <span className="ev-total">
          <span>Total · within budget</span>
          <b>Rs 940</b>
        </span>
        <span className="ev-btn">Review cart</span>
      </>
    ),
  },
  { from: "user", content: "Perfect, order it." },
  { from: "ai", content: "Cart’s ready. Confirm and pay with cash, eSewa, Khalti, card or QR." },
];

const steps = [
  ["Say it your way", "Type what you want in plain words: a dish, a mood, a budget. Voice ordering is on the way."],
  ["It asks what matters", "Veg or not, spice level, how many people, how much to spend. Only the questions it needs."],
  ["It builds the cart", "It matches restaurants and stores near you, picks the items and fills the cart for you."],
  ["You confirm, then pay", "Nothing is ordered until you review the cart. Change anything, then check out."],
];

const features = [
  ["Food delivery", "Your next meal, ordered by conversation.", "Ask the concierge or browse yourself. Local restaurants, delivered hot by Evrry’s own riders."],
  ["Grocery delivery", "Say your list. It shows up packed.", "A partner supermarket or store packs the order and we bring it to your door, with the same account and checkout as food."],
  ["Chat & calls", "Everyone in one place.", "Message and call friends, family, restaurants, shops and your rider without leaving the app or swapping phone numbers."],
  ["Payments", "Pay the way you already do.", "A dynamic QR already holds the amount and order, so you just scan and confirm."],
];

const delivery = [
  ["Our own delivery team.", "Riders are hired and managed by Evrry, so every delivery meets the same standard."],
  ["Live tracking.", "Follow your order from the kitchen to your door."],
  ["Cancel until cooking starts.", "Changed your mind? Cancel any time before the restaurant starts preparing."],
  ["You approve every AI cart.", "The concierge never orders on its own. You confirm before you pay."],
];

const partnerCols = [
  {
    kicker: "Restaurants",
    title: "Reach customers who order from their phones.",
    ticks: [
      "Your menu in front of every Evrry customer nearby",
      "A partner app to confirm and manage orders",
      "Delivery handled by Evrry’s own riders",
      "Chat with customers and riders in the app",
    ],
  },
  {
    kicker: "Supermarkets & stores",
    title: "Sell everyday essentials for delivery.",
    ticks: [
      "Grocery orders arrive ready to pack",
      "Same partner app and dashboard as restaurants",
      "We collect and deliver to the customer’s door",
      "Sell alongside restaurants in the same app",
    ],
  },
];

const two = (n: number) => String(n).padStart(2, "0");

function Eyebrow({ idx, children }: { idx: string; children: string }) {
  return (
    <p className="eyebrow">
      <Idx>{idx}</Idx> {children}
    </p>
  );
}

export default function EvrryPage() {
  return (
    <>
      <section className="page-header ev-hero">
        <div className="frame ev-hero-grid">
          <div className="ev-hero-text">
            <Breadcrumbs items={[{ label: "Evrry" }]} />
            <Annotation idx="00">Our Product</Annotation>
            <SplitHeading as="h1" className="page-title" style={{ marginTop: 18 }}>
              Tell Evrry what you want. It handles the rest.
            </SplitHeading>
            <p className="page-lead">{lead}</p>
            <div className="hero-cta-row">
              <Link className="pill-btn pill-lg" href="/contact?stage=evrry">
                <WithArrow>Get early access</WithArrow>
              </Link>
              <a className="link-btn" href="#how">
                <WithArrow arrow="›">See how it works</WithArrow>
              </a>
            </div>
          </div>
          <figure className="ev-device">
            <div className="ev-phone">
              <div className="ev-screen">
                <div className="ev-bar">
                  <span className="ev-avatar" aria-hidden="true" />
                  <span className="ev-bar-name">
                    Evrry<small>AI concierge</small>
                  </span>
                  <span className="ev-bar-dot" aria-hidden="true" />
                </div>
                <EvrryChat messages={chat} />
                <div className="ev-input" aria-hidden="true">
                  <span>Tell Evrry what you need…</span>
                  <span className="ev-mic" />
                </div>
              </div>
            </div>
            <figcaption className="ev-caption">Illustrative conversation · prototype design</figcaption>
          </figure>
        </div>
      </section>

      <section className="section" id="how">
        <div className="frame">
          <div className="section-top">
            <div>
              <Eyebrow idx="01">How the concierge works</Eyebrow>
              <SplitHeading className="display-section" style={{ marginTop: 10 }}>
                From a craving to a cart in one conversation.
              </SplitHeading>
            </div>
          </div>
          <ol className="ev-steps">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <span className="ev-step-num">{two(i + 1)}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section-soft">
        <div className="frame">
          <div className="section-top">
            <div>
              <Eyebrow idx="02">What’s inside</Eyebrow>
              <SplitHeading className="display-section" style={{ marginTop: 10 }}>
                One app for the everyday.
              </SplitHeading>
            </div>
          </div>
          <div className="ev-features">
            {features.map(([tag, title, text]) => (
              <article className="ev-feature" key={tag}>
                <span className="ev-feature-tag">{tag}</span>
                <h3>{title}</h3>
                <p>{text}</p>
                {tag === "Payments" ? (
                  <div className="disc-chips ev-pay">
                    {["Cash on delivery", "eSewa", "Khalti", "Card", "Dynamic QR"].map((c) => (
                      <span key={c}>{c}</span>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="frame grid-12">
          <div className="col-5">
            <Eyebrow idx="03">Delivery</Eyebrow>
            <SplitHeading className="display-section" style={{ marginTop: 10 }}>
              Arrives hot. Stays on track.
            </SplitHeading>
            <p className="page-lead" style={{ marginTop: 16 }}>
              Late, cold food is the reason people stop ordering. Evrry is built to fix that first.
            </p>
          </div>
          <div className="col-7">
            <ul className="numbered-spec">
              {delivery.map(([title, text], i) => (
                <li key={title}>
                  <span className="spec-num">{two(i + 1)}</span>
                  <span>
                    <b>{title}</b> {text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section section-soft" id="partners">
        <div className="frame">
          <div className="section-top">
            <div>
              <Eyebrow idx="04">For restaurants & stores</Eyebrow>
              <SplitHeading className="display-section" style={{ marginTop: 10 }}>
                Bring your business online, without building anything.
              </SplitHeading>
            </div>
            <Link className="link-btn" href="/contact?stage=evrry-partner">
              <WithArrow arrow="›">Become a partner</WithArrow>
            </Link>
          </div>
          <div className="split-cols">
            {partnerCols.map((c) => (
              <div className="split-col" key={c.kicker}>
                <span className="mono-kicker">{c.kicker}</span>
                <h3 style={{ margin: "10px 0 8px", fontSize: 22 }}>{c.title}</h3>
                <ul className="ev-ticks">
                  {c.ticks.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="frame grid-12">
          <div className="col-4">
            <Eyebrow idx="05">Questions</Eyebrow>
            <SplitHeading className="display-section" style={{ marginTop: 10 }}>
              Good to know.
            </SplitHeading>
          </div>
          <div className="col-8">
            <div className="faq-list" style={{ marginTop: 0 }}>
              <details className="faq-item">
                <summary>What if the concierge gets my order wrong?</summary>
                <p>
                  It never places an order on its own. You review and confirm the cart before paying, and you can cancel
                  until the restaurant starts preparing.
                </p>
              </details>
              <details className="faq-item">
                <summary>How can I pay?</summary>
                <p>
                  Cash on delivery, eSewa, Khalti, card, or a dynamic QR that already contains the amount and order, so you
                  only scan and confirm.
                </p>
              </details>
              <details className="faq-item">
                <summary>I run a restaurant or store. How do I join?</summary>
                <p>
                  Send us a note through the{" "}
                  <Link href="/contact?stage=evrry-partner" style={{ color: "var(--accent)" }}>
                    partner enquiry form
                  </Link>{" "}
                  and we’ll walk you through onboarding.
                </p>
              </details>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="early-access">
        <div className="frame hero-center" style={{ maxWidth: 760 }}>
          <Eyebrow idx="06">Early access</Eyebrow>
          <SplitHeading className="display-section" style={{ marginTop: 12 }}>
            Be first to order with Evrry.
          </SplitHeading>
          <p className="lead">Leave your details and we’ll be in touch with early access to Evrry.</p>
          <div className="cta-group">
            <Link className="pill-btn pill-lg" href="/contact?stage=evrry">
              <WithArrow>Get early access</WithArrow>
            </Link>
            <Link className="link-btn" href="/contact?stage=evrry-partner">
              <WithArrow arrow="›">Partner with Evrry</WithArrow>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
