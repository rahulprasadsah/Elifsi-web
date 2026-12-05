import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EnquiryCta, FaqSection, PageHeader, SpecSection, StatementSection } from "@/components/sections/PageBlocks";
import { getService, services } from "@/lib/data/services";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata(props: PageProps<"/services/[slug]">): Promise<Metadata> {
  const service = getService((await props.params).slug);
  return service
    ? pageMetadata({ title: service.metaTitle, description: service.lead, path: `/services/${service.slug}`, photo: service.photo })
    : {};
}

export default async function ServicePage(props: PageProps<"/services/[slug]">) {
  const service = getService((await props.params).slug);
  if (!service) notFound();

  return (
    <>
      <PageHeader
        crumbs={[{ href: "/services", label: "Services" }, { label: service.name }]}
        idx={service.headerIdx}
        label={service.headerLabel}
        title={service.title}
        lead={service.lead}
        photo={service.photo}
      />
      <SpecSection idx="01" block={service.spec1} />
      <SpecSection idx="02" block={service.spec2} soft />
      <StatementSection idx="03" label={service.fit.label} text={service.fit.text} />
      <FaqSection idx="04" block={service.faq} />
      <EnquiryCta cta={service.cta} />
    </>
  );
}
