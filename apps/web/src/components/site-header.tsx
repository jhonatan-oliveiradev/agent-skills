import type { Route } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/catalog";
import { localizePath } from "@/lib/i18n";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { siteChromeCopy, type SiteChromeContextKey } from "@/lib/site-chrome-copy";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeTransitionToggle } from "./theme-switcher";
import type { RouteFigure } from "./editorial/route-art";
import { EditorialNavigation } from "./editorial-navigation";

export function SiteHeader({ locale }: Readonly<{ locale: Locale }>) {
  const copy = messages[locale];
  const chrome = siteChromeCopy[locale].header;
  const catalog = getCatalog();
  const links = ([
    ["/skills", copy.navigation.skills, "skills", "glass", "blue"],
    ["/packs", copy.navigation.packs, "packs", "stone", "cloth"],
    ["/getting-started", copy.navigation.gettingStarted, "gettingStarted", "hand", "stone"],
    ["/built-with-skills", copy.navigation.builtWithSkills, "builtWithSkills", "knight", "black"],
    ["/roadmap", copy.navigation.roadmap, "roadmap", "sphere", "black"],
    ["/career-lab", copy.navigation.careerLab, "careerLab", "veil", "blue"],
    ["/about", copy.navigation.about, "about", "stone", "stone"],
  ] as const).map(([path, label, contextKey, figure, ground]) => {
    const key: SiteChromeContextKey = contextKey;
    return {
      href: localizePath(path, locale) as Route,
      label,
      figure: figure as RouteFigure,
      ground,
      ...chrome.contexts[key],
    } as const;
  });

  const utilities = <>
    <LocaleSwitcher locale={locale} />
    <ThemeTransitionToggle className="site-theme-toggle" locale={locale} />
  </>;

  return (
    <header className="site-header" data-site-chrome="publication-bar">
      <div className="site-header__inner">
        <div className="site-header__identity">
          <Link className="site-header__home" aria-label={copy.brandLabel} href={`/${locale}` as Route}>
            <span className="site-header__wordmark" aria-hidden="true">Agent Skills</span>
            <span className="sr-only">{copy.brandLabel}</span>
          </Link>
        </div>
        <EditorialNavigation
          closeLabel={copy.navigation.close}
          collectionLabel={chrome.collectionLabel}
          cta={copy.navigation.cta}
          indexLabel={chrome.index}
          indexSummary={chrome.indexSummary}
          indexTitle={chrome.indexTitle}
          label={copy.navigation.label}
          links={links}
          metadata={{
            packs: catalog.packs.length,
            skills: catalog.skills.length,
            version: catalog.version,
          }}
          openLabel={copy.navigation.open}
          versionLabel={chrome.versionLabel}
          utilities={utilities}
        />
      </div>
    </header>
  );
}
