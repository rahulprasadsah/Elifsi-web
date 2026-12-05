import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SplitHeading } from "@/components/motion/text";
import {
  Annotation,
  EnquiryCta,
  FaqSection,
  MetaArrow,
  PageHeader,
  RuledList,
  SpecSection,
} from "@/components/sections/PageBlocks";
import { audiences, getAudience } from "@/lib/data/audiences";
import { getService } from "@/lib/data/services";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return audiences.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata(props: PageProps<"/who-we-build-for/[slug]">): Promise<Metadata> {
  const audience = getAudience((await props.params).slug);
  return audience
    ? pageMetadata({ title: audience.metaTitle, description: audience.lead, path: `/who-we-build-for/${audience.slug}`, photo: audience.photo })
    : {};
}

export default async function AudiencePage(props: PageProps<"/who-we-build-for/[slug]">) {
  const audience = getAudience((await props.params).slug);
  if (!audience) notFound();

  const capabilities = audience.capabilities.items.map((item) => {
    const service = getService(item.service);
    if (!service) throw new Error(`Unknown service "${item.service}" in audience "${audience.slug}"`);
    return {
      href: `/services/${service.slug}`,
      name: service.listName,
      summary: item.summary,
      meta: <MetaArrow>Explore service</MetaArrow>,
    };
  });

  return (
    <>
      <PageHeader
        crumbs={[{ href: "/who-we-build-for", label: "Who We Build For" }, { label: audience.name }]}
        idx={audience.headerIdx}
        label={audience.headerLabel}
        title={audience.title}
        lead={audience.lead}
        photo={audience.photo}
      />
      <SpecSection idx="01" block={audience.spec1} />
      <SpecSection idx="02" block={audience.spec2} soft />
      <section className="section">
        <div className="frame">
          <Annotation idx="03">{audience.capabilities.label}</Annotation>
          <SplitHeading className="display-section" style={{ marginTop: 18 }}>
            {audience.capabilities.heading}
          </SplitHeading>
          <RuledList items={capabilities} />
        </div>
      </section>
      <FaqSection idx="04" block={audience.faq} />
      <EnquiryCta cta={audience.cta} />
    </>
  );
}
