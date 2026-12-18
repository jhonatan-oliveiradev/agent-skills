import type { LocalizedPack } from "@/lib/catalog";
import type { Locale } from "@/lib/locales";

const labels = {
  en: {
    ping: ["Voice credential", "Voice channel", "Active Space membership", "Credential issued", "Verified at issuance"],
    rocket: ["Dependency review", "Obsolete Cosmic SDK", "Public runtime: payload + local fallback", "Historical migration: native fetch", "Change illustrated; not a code excerpt"],
    motion: ["Motion study", "Eclipse reconstruction", "Continuous motion", "On-demand frame", "Illustration of the reduced-motion behavior"],
    example: "EXAMPLE WORKFLOW",
    request: "A new product interface",
    output: "A reviewable interface system",
    methods: "METHODS IN THE PACK",
    sample: "A SAMPLE OF THE METHOD",
  },
  "pt-BR": {
    ping: ["Credencial de voz", "Canal de voz", "Vínculo ativo no Space", "Credencial emitida", "Verificado na emissão"],
    rocket: ["Revisão de dependências", "SDK Cosmic obsoleto", "Runtime público: payload + fallback local", "Migração histórica: fetch nativo", "Mudança ilustrada; não é trecho de código"],
    motion: ["Estudo de movimento", "Reconstrução do eclipse", "Movimento contínuo", "Quadro sob demanda", "Ilustração do comportamento com movimento reduzido"],
    example: "EXEMPLO DE WORKFLOW",
    request: "Uma nova interface de produto",
    output: "Uma interface de produto pronta para revisão",
    methods: "MÉTODOS DO PACK",
    sample: "UMA AMOSTRA DO MÉTODO",
  },
} as const;

export function ProofArrow() {
  return <span aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 12 12 4M6 4h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></span>;
}

function EclipseContactSheet() {
  return (
    <svg className="product-proof__contact-sheet" viewBox="0 0 600 176" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="proof-eclipse-edge" x1="0" x2="1" y1="1" y2="0" gradientUnits="objectBoundingBox">
          <stop stopColor="#694366" /><stop offset=".36" stopColor="#e3a1ab" /><stop offset=".78" stopColor="#b96589" /><stop offset="1" stopColor="#46384f" />
        </linearGradient>
        <radialGradient id="proof-eclipse-halo">
          <stop offset=".36" stopColor="#cb839e" stopOpacity=".32" /><stop offset="1" stopColor="#9b547f" stopOpacity="0" />
        </radialGradient>
        <g id="proof-eclipse-frame">
          <circle r="85" fill="url(#proof-eclipse-halo)" />
          <path d="M-52 12C-57-14-41-42-16-51 10-60 37-48 49-25 61-3 51 28 29 43 7 58-23 53-40 33Z" fill="#0e1721" stroke="url(#proof-eclipse-edge)" strokeWidth="3" />
          <path d="M-54 13C-61-18-42-47-15-56 15-66 45-48 55-20M-33 37  -12 47M17 46 35 36" stroke="#e4a6bc" strokeOpacity=".65" strokeWidth="1.2" />
          <path d="M-42 18-25 6-8 9 4-2 23 4 38-13M-18 36-8 20 12 23 28 11M-30-18-17-26-5-19 6-27 29-21" stroke="#91a7c0" strokeOpacity=".25" />
        </g>
      </defs>
      <path d="M0 .5H600M0 175.5H600M200 0V176M400 0V176" stroke="#71908f" />
      <path d="M0 88H600" stroke="#71908f" strokeOpacity=".4" strokeDasharray="3 6" />
      <g className="product-proof__contact-motion">
        <use href="#proof-eclipse-frame" transform="translate(97 90) scale(.85) rotate(-26)" opacity=".64" />
        <use href="#proof-eclipse-frame" transform="translate(300 88) scale(.98) rotate(-8)" />
      </g>
      <use href="#proof-eclipse-frame" transform="translate(500 88) rotate(13)" />
    </svg>
  );
}

export function CaseProofArt({ slug, locale }: Readonly<{ slug: string; locale: Locale }>) {
  const { ping, rocket, motion } = labels[locale];

  if (slug === "ping-space-voice-membership-authorization") return (
    <div className="product-proof product-proof--ping">
      <figure className="product-proof__sheet">
        <header><span>PING / Spaces</span><span>01</span></header>
        <p className="product-proof__headline">{ping[0]}</p>
        <ol className="product-proof__sequence">
          {ping.slice(1, 4).map((line, index) => <li key={line}><span aria-hidden="true">0{index + 1}</span>{line}</li>)}
        </ol>
        <figcaption className="product-proof__seal">{ping[4]}</figcaption>
      </figure>
    </div>
  );

  if (slug === "rocket-codebase-intelligence-cosmic-sdk-removal") return (
    <div className="product-proof product-proof--rocket">
      <figure className="product-proof__sheet">
        <header><span>Rocket UNESP</span><span>02</span></header>
        <p className="product-proof__headline">{rocket[0]}</p>
        <ul className="product-proof__diff">
          <li><span aria-hidden="true">−</span><del>{rocket[1]}</del></li>
          <li><span aria-hidden="true">=</span>{rocket[2]}</li>
          <li><span aria-hidden="true">=</span>{rocket[3]}</li>
        </ul>
        <figcaption>{rocket[4]}</figcaption>
      </figure>
    </div>
  );

  if (slug !== "tsukihara-cinematic-motion-hardening") return null;

  return (
    <div className="product-proof product-proof--motion">
      <figure className="product-proof__sheet">
        <header><span>{motion[0]}</span><span>03</span></header>
        <p className="product-proof__headline">{motion[1]}</p>
        <EclipseContactSheet />
        <div className="product-proof__frame-labels"><span>{motion[2]}</span><span>{motion[3]}</span></div>
        <figcaption>{motion[4]}</figcaption>
      </figure>
    </div>
  );
}

export function PackMethodMap({ pack, locale, featured }: Readonly<{
  pack: LocalizedPack;
  locale: Locale;
  featured: boolean;
}>) {
  const copy = labels[locale];
  return (
    <div className={`product-pack__map${featured ? " product-pack__map--featured" : ""}`}>
      <span className="product-pack__map-label">{featured ? copy.example : copy.methods}</span>
      {featured && <span className="product-pack__flow-line" aria-hidden="true" />}
      {featured && <div className="product-pack__request"><span>INPUT / 01</span><strong>{copy.request}</strong></div>}
      <ol className="product-pack__methods">
        {pack.skills.slice(0, 3).map((skill, index) => (
          <li key={skill.slug}><span>0{index + 1}</span><strong>{skill.displayName}</strong><span>↗</span></li>
        ))}
      </ol>
      {featured && <div className="product-pack__output"><span>OUTPUT / 03</span><strong>{copy.output}</strong><span>✓</span></div>}
      <span className="product-pack__map-foot">{copy.sample} / 03—{String(pack.skills.length).padStart(2, "0")}</span>
    </div>
  );
}
