import type { Route } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/catalog";
import { localizePath } from "@/lib/i18n";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { siteChromeCopy } from "@/lib/site-chrome-copy";
import { OceanRelief } from "./footer/ocean-relief";
import "./footer/ocean-footer.css";

const repositoryUrl = "https://github.com/jhonatan-oliveiradev/agent-skills";
const portfolioUrl = "https://jhonatanoliveira.com";

export function SiteFooter({ locale }: Readonly<{ locale: Locale }>) {
  const copy = messages[locale];
  const chrome = siteChromeCopy[locale].footer;
  const catalog = getCatalog();

  const exploreLinks = [
    ["/skills", copy.navigation.skills],
    ["/packs", copy.navigation.packs],
    ["/built-with-skills", copy.navigation.builtWithSkills],
  ] as const;

  const projectLinks = [
    ["/getting-started", copy.navigation.gettingStarted],
    ["/roadmap", copy.navigation.roadmap],
    ["/about", copy.navigation.about],
    ["/changelog", copy.navigation.changelog],
    ["/contribute", copy.navigation.contribute],
  ] as const;

  return (
    <footer className="site-footer ocean-footer" data-footer-mode="ocean">
      <div className="ocean-footer__sheet">
        <div className="ocean-footer__body">
          <div className="ocean-footer__intro">
            <Link className="ocean-footer__brand" href={localizePath("/", locale) as Route}>Agent Skills</Link>
            <p>{locale === "pt-BR" ? "Biblioteca aberta de skills instaláveis para agentes de IA." : "An open library of installable skills for AI agents."}</p>
            <a href={repositoryUrl} rel="noreferrer noopener" target="_blank">GitHub</a>
          </div>
          <nav aria-label={copy.footer.navigationLabel} className="ocean-footer__directory">
            <div>
              <h2>{chrome.explore}</h2>
              <ul>{exploreLinks.map(([path, label]) => (
                <li key={path}><Link href={localizePath(path, locale) as Route}>{label}</Link></li>
              ))}</ul>
            </div>

            <div>
              <h2>{chrome.project}</h2>
              <ul>{projectLinks.map(([path, label]) => (
                <li key={path}><Link href={localizePath(path, locale) as Route}>{label}</Link></li>
              ))}</ul>
            </div>

            <div>
              <h2>{chrome.source}</h2>
              <ul>
                <li><a href={repositoryUrl} rel="noreferrer noopener" target="_blank">{copy.footer.source}</a></li>
                <li><a href={`${repositoryUrl}/issues`} rel="noreferrer noopener" target="_blank">{copy.footer.contribute}</a></li>
              </ul>
            </div>

            <div>
              <h2>{chrome.collection}</h2>
              <dl className="ocean-footer__collection">
                <div><dt>{chrome.releaseLabel}</dt><dd>{catalog.version}</dd></div>
                <div><dt>{chrome.methodsLabel}</dt><dd>{catalog.skills.length}</dd></div>
                <div><dt>{chrome.packsLabel}</dt><dd>{catalog.packs.length}</dd></div>
              </dl>
            </div>
          </nav>
        </div>

        <div className="ocean-footer__bottom">
          <p>© {new Date().getFullYear()} Agent Skills Studio</p>
          <a href={portfolioUrl} rel="author noreferrer" target="_blank">{copy.footer.signature}</a>
        </div>
      </div>
      <OceanRelief />
    </footer>
  );
}
