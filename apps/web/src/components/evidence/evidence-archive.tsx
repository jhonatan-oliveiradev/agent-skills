import { EditorialMetadata } from "@/components/editorial/editorial-metadata";
import { EditorialPageHero } from "@/components/editorial/editorial-page-hero";
import { EditorialSectionHeading } from "@/components/editorial/editorial-section-heading";
import type { BuiltWithSkillsCase } from "@/lib/built-with-skills";
import { editorialEvidenceCopy } from "@/lib/editorial-evidence-copy";
import type { Locale } from "@/lib/locales";
import { EvidenceFeature } from "./evidence-feature";

export function EvidenceArchive({
  cases,
  locale,
  skills,
}: Readonly<{
  cases: readonly BuiltWithSkillsCase[];
  locale: Locale;
  skills: Readonly<Record<string, { readonly slug: string; readonly displayName: string }>>;
}>) {
  const copy = editorialEvidenceCopy[locale];
  const uniqueMethods = new Set(cases.flatMap((item) => item.skills));
  const evidenceCount = cases.reduce((count, item) => count + item.evidence.length, 0);

  return (
    <article className="shell evidence-archive" data-evidence-archive>
      <EditorialPageHero
        className="evidence-archive__hero"
        art={{ figure: "knight", ground: "black" }}
        eyebrow={copy.archiveLabel}
        title={copy.archiveTitle}
        summary={copy.archiveSummary}
        metadata={[
          { label: copy.reportsMetric, value: String(cases.length).padStart(2, "0") },
          { label: copy.sourcesMetric, value: String(evidenceCount).padStart(2, "0") },
          { label: copy.methodsMetric, value: String(uniqueMethods.size).padStart(2, "0") },
        ]}
      />

      <section
        className="evidence-archive__classification-guide grid items-end gap-10 border-b border-[var(--border)] py-16 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-16 md:py-24"
        data-evidence-classification-guide
        aria-labelledby="evidence-classification-guide-title"
      >
        <EditorialSectionHeading
          eyebrow={copy.evidenceClass}
          title={copy.classificationGuideTitle}
        />
        <EditorialMetadata
          items={[
            { label: "01", value: copy.realUseSummary },
            { label: "02", value: copy.internalSummary },
          ]}
        />
      </section>

      <section className="evidence-archive__index" aria-label={copy.archiveLabel}>
        {cases.map((item, index) => (
          <EvidenceFeature
            key={item.slug}
            item={item}
            locale={locale}
            index={index}
            leading={index === 0}
            skills={item.skills.map((slug) => skills[slug]).filter(Boolean)}
            labels={{
              leading: copy.leading,
              report: copy.report,
              methodsApplied: copy.methodsApplied,
              internalEvidence: copy.internalEvidence,
              realUseEvidence: copy.realUseEvidence,
              sourceAvailable: copy.sourceAvailable,
              inspect: copy.inspect,
              evidenceRecord: copy.evidenceRecord,
            }}
          />
        ))}
      </section>
    </article>
  );
}
