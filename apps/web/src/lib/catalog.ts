import "server-only";
import generatedCatalog from "@/generated/catalog.json";
import type { Locale } from "./locales";
import type { SkillCatalogItem } from "./skill-filters";

interface CatalogSkillLocale {
  readonly displayName: string;
  readonly summary: string;
  readonly primaryBenefit: string;
  readonly whenToUse: string;
  readonly whenNotToUse: string;
  readonly useCases: readonly string[];
  readonly examplePrompts: readonly string[];
}

interface CatalogDependency {
  readonly name: string;
  readonly type: string;
  readonly required: boolean;
  readonly url?: string;
}

interface CatalogCompatibility {
  readonly surfaces: readonly string[];
  readonly operatingSystems: readonly string[];
  readonly installModes: readonly string[];
}

interface CatalogSkill {
  readonly slug: string;
  readonly category: string;
  readonly packs: readonly string[];
  readonly maturity: string;
  readonly difficulty: string;
  readonly tags: readonly string[];
  readonly compatibility: CatalogCompatibility;
  readonly dependencies: readonly CatalogDependency[];
  readonly relatedSkills: readonly string[];
  readonly version: string;
  readonly updatedAt: string;
  readonly publishedAt?: string;
  readonly locales: Readonly<Record<Locale, CatalogSkillLocale>>;
}

interface CatalogPack {
  readonly slug: string;
  readonly status: "active" | "planned";
  readonly featured: boolean;
  readonly color: string;
  readonly version: string;
  readonly skillSlugs: readonly string[];
  readonly publishedAt?: string;
  readonly updatedAt?: string;
  readonly locales: Readonly<
    Record<
      Locale,
      {
        readonly name: string;
        readonly summary: string;
        readonly description: string;
        readonly outcomes: readonly string[];
      }
    >
  >;
}

export interface Catalog {
  readonly schemaVersion: string;
  readonly version: string;
  readonly defaultLocale: Locale;
  readonly locales: readonly Locale[];
  readonly sourceDigest: string;
  readonly filters: Readonly<{
    readonly categories: readonly string[];
    readonly packs: readonly string[];
    readonly difficulty: readonly string[];
    readonly maturity: readonly string[];
  }>;
  readonly counts: Readonly<Record<string, unknown>>;
  readonly skills: readonly CatalogSkill[];
  readonly packs: readonly CatalogPack[];
}

export interface LocalizedSkillDetail extends SkillCatalogItem, CatalogSkillLocale {
  readonly compatibility: CatalogCompatibility;
  readonly dependencies: readonly CatalogDependency[];
  readonly relatedSkills: readonly { readonly slug: string; readonly displayName: string }[];
  readonly version: string;
  readonly updatedAt: string;
}

export interface LocalizedPack {
  readonly slug: string;
  readonly status: "active" | "planned";
  readonly featured: boolean;
  readonly color: string;
  readonly version: string;
  readonly name: string;
  readonly summary: string;
  readonly description: string;
  readonly outcomes: readonly string[];
  readonly publishedAt?: string;
  readonly updatedAt?: string;
  readonly skills: readonly SkillCatalogItem[];
}

const catalog = Object.freeze(generatedCatalog) as unknown as Catalog;

export function getCatalog(): Catalog {
  return catalog;
}

export function getCatalogCounts(): Catalog["counts"] {
  return catalog.counts;
}

export function getSupportedLocales(): readonly Locale[] {
  return catalog.locales;
}

export function getLocalizedSkills(locale: Locale): readonly SkillCatalogItem[] {
  return catalog.skills.map((skill) => ({
    slug: skill.slug,
    category: skill.category,
    packs: skill.packs,
    maturity: skill.maturity,
    difficulty: skill.difficulty,
    tags: skill.tags,
    displayName: skill.locales[locale].displayName,
    summary: skill.locales[locale].summary,
    primaryBenefit: skill.locales[locale].primaryBenefit,
    publishedAt: skill.publishedAt,
    updatedAt: skill.updatedAt,
  }));
}

export function getLocalizedPackNames(locale: Locale): Readonly<Record<string, string>> {
  return Object.fromEntries(catalog.packs.map((pack) => [pack.slug, pack.locales[locale].name]));
}

export function getLocalizedSkillBySlug(
  locale: Locale,
  slug: string,
): LocalizedSkillDetail | undefined {
  const skill = catalog.skills.find((candidate) => candidate.slug === slug);
  if (!skill) return undefined;

  return {
    ...getLocalizedSkills(locale).find((candidate) => candidate.slug === slug)!,
    ...skill.locales[locale],
    compatibility: skill.compatibility,
    dependencies: skill.dependencies,
    relatedSkills: skill.relatedSkills.map((relatedSlug) => {
      const related = catalog.skills.find((candidate) => candidate.slug === relatedSlug)!;
      return { slug: relatedSlug, displayName: related.locales[locale].displayName };
    }),
    version: skill.version,
    updatedAt: skill.updatedAt,
  };
}

export function getSkillInstallCommands(slug: string) {
  return {
    bash: `./install.sh --skill ${slug}`,
    powershell: `./install.ps1 --skill ${slug}`,
  } as const;
}

export function getLocalizedPacks(locale: Locale): readonly LocalizedPack[] {
  const skills = getLocalizedSkills(locale);
  return [...catalog.packs].sort((a, b) => {
    if (a.status !== b.status) return a.status === "active" ? -1 : 1;
    return (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "") || a.slug.localeCompare(b.slug);
  }).map((pack) => ({
    slug: pack.slug,
    status: pack.status,
    featured: pack.featured,
    color: pack.color,
    version: pack.version,
    publishedAt: pack.publishedAt,
    updatedAt: pack.updatedAt,
    ...pack.locales[locale],
    skills: pack.skillSlugs.map((slug) => skills.find((skill) => skill.slug === slug)!),
  }));
}

export function getLocalizedPackBySlug(
  locale: Locale,
  slug: string,
): LocalizedPack | undefined {
  return getLocalizedPacks(locale).find((pack) => pack.slug === slug);
}

export function getPackInstallCommands(slug: string, status: "active" | "planned") {
  if (status !== "active") return undefined;
  return {
    bash: `./install.sh --pack ${slug}`,
    powershell: `./install.ps1 --pack ${slug}`,
  } as const;
}
