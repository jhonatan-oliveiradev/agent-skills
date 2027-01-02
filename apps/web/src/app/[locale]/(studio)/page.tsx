import { CatalogRecencyBadge } from "@/components/catalog-recency-badge";
import type { Metadata, Route } from "next";
import { AgentSkillIndex } from "@/components/home/agent-skill-index";
import Image from "next/image";
import Link from "next/link";
import { resolveLocale } from "@/components/foundation-route";
import { CaseProofArt } from "@/components/home/product-proof-art";
import { PackWorkshop } from "@/components/home/pack-workshop";
import { AgentThesis } from "@/components/home/agent-thesis";
import { CinemaMotion } from "@/components/home/cinema/cinema-motion";
import "@/components/home/cinema/cinema.css";
import { AgentMethod } from "@/components/home/agent-method";
import { methodCopy } from "@/components/home/agent-method-copy";
import { getBuiltWithSkillsCases } from "@/lib/built-with-skills";
import { getLocalizedPacks, getLocalizedSkills } from "@/lib/catalog";
import { StatueScene } from "@/components/home/agent-hero/statue-scene";

type HomePageProps = Readonly<{ params: Promise<{ locale: string }> }>;

const content = {
  en: {
    marker: "AN OPEN LIBRARY FOR AI AGENTS",
    headline: ["Your agent has\ntools.", "Give it\na method."],
    intro: "Give your agent a process to investigate, build and verify.",
    surface: "Glass sculpture",
    discover: "Explore the skills",
    seeHow: "See how it works",
    workTitle: <>Real work.<br />Traceable decisions.</>,
    workText: "See where these methods were used in actual projects. Each case documents the problem, the decisions and the evidence.",
    workResults: ["The credential issuer verifies active Space membership.", "The obsolete SDK is removed; historical migration stays.", "The eclipse stays cinematic; reduced motion renders on demand."],
    resultLabel: "VERIFIED RESULT",
    viewCase: "Read the case",
    allCases: "Explore all cases",
    skillsTitle: "Skill index",
    allSkills: "Browse all skills",
    installTitle: <>A method you can actually use.</>,
    installText: "Look inside the skill, install it in your project, and put it to work on your next real request.",
    installSteps: ["Choose a skill", "Install the method", "Start with a real brief"],
    installCommand: "From the repository root · example: Motion Direction",
    installAction: "See the installation guide",
    packsTitle: "Skill packs",
    packAction: "Explore pack",
    allPacks: "See all packs",
    closingTitle: <>Give the work<br />a better process.</>,
    closingText: "Explore a skill, inspect its source, and bring it into your workflow.",
    install: "How to install",
    source: "View the source",
    caseFallback: "An inspectable account of the work, decisions and verification.",
  },
  "pt-BR": {
    marker: "BIBLIOTECA ABERTA PARA AGENTES DE IA",
    headline: ["Seu agente\ntem ferramentas.", "Dê a ele\num método."],
    intro: "Skills para o seu agente investigar, executar e conferir a entrega.",
    surface: "Escultura de vidro",
    discover: "Explorar as skills",
    seeHow: "Veja como funciona",
    workTitle: <>Trabalho real.<br />Decisões rastreáveis.</>,
    workText: "Veja onde estes métodos foram usados em projetos reais. Cada caso documenta o problema, as decisões e as evidências.",
    workResults: ["A emissão da credencial verifica a participação ativa no Space.", "O SDK obsoleto sai; a migração histórica continua.", "O eclipse mantém a direção; o modo reduzido renderiza sob demanda."],
    resultLabel: "RESULTADO VERIFICADO",
    viewCase: "Ler o case",
    allCases: "Explorar todos os cases",
    skillsTitle: "Índice de skills",
    allSkills: "Ver todas as skills",
    installTitle: <>Um método para usar de verdade.</>,
    installText: "Veja as instruções da skill, instale no seu projeto e coloque o método em ação no próximo pedido real.",
    installSteps: ["Escolha uma skill", "Instale o método", "Comece com um pedido real"],
    installCommand: "Na raiz do repositório · exemplo: Direção de Motion",
    installAction: "Ver guia de instalação",
    packsTitle: "Packs de skills",
    packAction: "Conhecer o pack",
    allPacks: "Ver todos os packs",
    closingTitle: <>Dê ao trabalho<br />um processo melhor.</>,
    closingText: "Explore uma skill, inspecione sua origem e leve o método para o seu workflow.",
    install: "Como instalar",
    source: "Ver código-fonte",
    caseFallback: "Um relato inspecionável do trabalho, das decisões e da verificação.",
  },
} as const;

const featuredSlugs = ["designing-ui-systems", "building-premium-nextjs-interfaces", "craft-premium-motion"] as const;
const caseSlugs = ["ping-space-voice-membership-authorization", "rocket-codebase-intelligence-cosmic-sdk-removal", "tsukihara-cinematic-motion-hardening"] as const;
const packSlugs = ["frontend-product", "motion", "application-security"] as const;

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return {
    title: locale === "pt-BR" ? "Agent Skills Studio — Métodos para criar melhor" : "Agent Skills Studio — Better ways to build",
    description: locale === "pt-BR" ? "Skills instaláveis para agentes de IA. Explore métodos, resultados reais e leve uma nova capacidade para seu workflow." : "Installable skills for AI agents. Explore methods, real outcomes, and bring a new capability into your workflow.",
    alternates: { canonical: `/${locale}`, languages: { en: "/en", "pt-BR": "/pt-BR", "x-default": "/en" } },
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const locale = await resolveLocale(params);
  const copy = content[locale];
  const skills = getLocalizedSkills(locale);
  const packs = getLocalizedPacks(locale).filter((pack) => pack.status === "active");
  const cases = getBuiltWithSkillsCases(locale);
  const featured = featuredSlugs.map((slug) => skills.find((skill) => skill.slug === slug)).filter((skill): skill is NonNullable<typeof skill> => Boolean(skill));
  const featuredCases = caseSlugs.map((slug) => cases.find((item) => item.slug === slug)).filter((item): item is NonNullable<typeof item> => Boolean(item));
  const featuredPacks = packs.filter((pack) => packSlugs.some((slug) => slug === pack.slug));
  const href = (path: string) => `/${locale}${path}` as Route;

  return (
    <div className="product-home sg">
      <CinemaMotion />
      <div className="product-intro" aria-hidden="true">
        <div className="product-intro__center">
          <Image src="/brand/agent-skills-logo-horizontal.svg" alt="" width={745} height={290} priority />
          <span className="product-intro__caption">{locale === "pt-BR" ? "MÉTODOS PARA CRIAR MELHOR" : "BETTER WAYS TO BUILD"}</span>
          <span className="product-intro__bar"><span /></span>
        </div>
      </div>

      <section className="sg-hero" data-tone="dark" data-stage aria-labelledby="product-title">
        <div className="sg-hero__stage">
          <StatueScene materialLabel={copy.surface} />
          <p className="sg-hero__marker">{copy.marker}</p>
          <h1 id="product-title"><span className="sg-hero__a"><span>{copy.headline[0]}</span></span>{" "}<span className="sg-hero__b"><span>{copy.headline[1]}</span></span></h1>
          <span className="sg-hero__shade" aria-hidden="true" />
          <p className="sg-hero__method" aria-hidden="true"><span>{copy.headline[1].replace("\n", " ")}</span></p>
          <div className="sg-hero__intro">
            <p>{copy.intro}</p>
            <div className="sg-hero__actions">
              <Link className="sg-button" href={href("/skills")}>{copy.discover}</Link>
              <a className="sg-link" href="#product-demo">{copy.seeHow}</a>
            </div>
          </div>
          <span className="sg-hero__cloth" aria-hidden="true" />
        </div>
      </section>

      <AgentThesis locale={locale} />

      <section className="sg-method" id="product-demo" data-tone="dark" data-stage data-steps aria-labelledby="demo-title">
        <div className="sg-method__stage">
          <div className="sg-method__heading">
            <h2 id="demo-title">{methodCopy[locale].title}</h2>
            <p>{methodCopy[locale].example}</p>
          </div>
          <AgentMethod locale={locale} />
        </div>
      </section>

      <section className="sg-cases" data-tone="light" aria-labelledby="work-title">
        <header className="sg-cases__intro">
          <h2 id="work-title" aria-label={locale === "pt-BR" ? "Trabalho real. Decisões rastreáveis." : "Real work. Traceable decisions."}>{copy.workTitle}</h2>
          <div>
            <p>{copy.workText}</p>
            <Link className="sg-link" href={href("/built-with-skills")}>{copy.allCases}</Link>
          </div>
        </header>
        {featuredCases.map((item, index) => (
          <article className={`sg-case sg-case--${index + 1}`} key={item.slug} data-case data-stage data-tone={index === 0 ? "light" : "dark"} aria-labelledby={`case-${item.slug}`}>
            <div className="sg-case__inner">
              <div className="sg-case__art"><CaseProofArt slug={item.slug} locale={locale} /></div>
              <div className="sg-case__content">
                <span className="sg-case__project">{item.project.name}</span>
                <h3 id={`case-${item.slug}`}>{item.title}</h3>
                <p>{item.summary || copy.caseFallback}</p>
                <p className="sg-case__result"><small>{copy.resultLabel}</small>{copy.workResults[index]}</p>
                <Link className="sg-link" href={href(`/built-with-skills/${item.slug}`)} aria-describedby={`case-${item.slug}`}>{copy.viewCase}</Link>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="sg-index" data-tone="dark" data-stage data-steps aria-labelledby="skills-title">
        <div className="sg-index__stage">
          <h2 id="skills-title">{copy.skillsTitle}</h2>
          <AgentSkillIndex
            locale={locale}
            skills={featured.map((skill) => ({
              slug: skill.slug,
              displayName: skill.displayName,
              publishedAt: skill.publishedAt,
              updatedAt: skill.updatedAt,
              href: href(`/skills/${skill.slug}`),
            }))}
          />
          <Link className="sg-link sg-index__all" href={href("/skills")}>{copy.allSkills}</Link>
        </div>
      </section>

      <section className="sg-packs" data-tone="dark" aria-labelledby="packs-title">
        <header>
          <h2 id="packs-title">{copy.packsTitle}</h2>
          <Link className="sg-link" href={href("/packs")}>{copy.allPacks}</Link>
        </header>
        {featuredPacks.map((pack) => (
          <article className="sg-pack" data-pack={pack.slug} key={pack.slug} aria-labelledby={`pack-${pack.slug}`}>
            <h3 id={`pack-${pack.slug}`}><CatalogRecencyBadge item={pack} locale={locale} />{pack.name}</h3>
            <div className="sg-pack__copy">
              <p>{pack.summary}</p>
              <p className="sg-pack__count">{pack.skills.length} skills</p>
              <Link className="sg-link" href={href(`/packs/${pack.slug}`)} aria-describedby={`pack-${pack.slug}`}>{copy.packAction}</Link>
            </div>
            <PackWorkshop slug={pack.slug} locale={locale} />
          </article>
        ))}
      </section>

      <div className="sg-finale" data-tone="dark" data-stage>
        <div className="sg-finale__rail" aria-hidden="true"><div className="sg-finale__backdrop">
          <div className="sg-finale__statue"><Image src="/agent-hero/glass-cloth.webp" width={1000} height={1475} alt="" unoptimized /></div>
        </div></div>
        <section className="sg-install" aria-labelledby="install-title">
          <div className="sg-install__intro">
            <h2 id="install-title">{copy.installTitle}</h2>
            <p>{copy.installText}</p>
            <Link className="sg-link" href={href("/getting-started")}>{copy.installAction}</Link>
          </div>
          <div className="sg-install__detail">
            <ol>{copy.installSteps.map((step) => <li key={step}>{step}</li>)}</ol>
            <div className="sg-install__terminal">
              <p>{copy.installCommand}</p>
              <code><span aria-hidden="true">$ </span>./install.sh --skill craft-premium-motion</code>
            </div>
          </div>
        </section>
        <section className="sg-close" aria-labelledby="close-title">
          <h2 id="close-title">{copy.closingTitle}</h2>
          <div className="sg-close__next">
            <p>{copy.closingText}</p>
            <div className="sg-close__actions">
              <Link className="sg-button" href={href("/skills")}>{copy.discover}</Link>
              <Link className="sg-link" href={href("/getting-started")}>{copy.install}</Link>
              <a className="sg-link" href="https://github.com/jhonatan-oliveiradev/agent-skills" target="_blank" rel="noopener noreferrer">{copy.source}</a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
