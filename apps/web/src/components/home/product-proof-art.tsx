import { EclipsePhases, EclipseStage } from "@/components/home/eclipse/eclipse-study";
import type { Locale } from "@/lib/locales";

const labels = {
  en: {
    ping: ["Voice credential", "Voice channel", "Active Space membership", "Credential issued", "Verified at issuance"],
    rocket: ["Dependency review", "Obsolete Cosmic SDK", "Public runtime: payload + local fallback", "Historical migration: native fetch", "Change illustrated; not a code excerpt"],
    motion: ["Motion study", "Eclipse reconstruction", "Continuous motion", "On-demand frame", "Illustration of the reduced-motion behavior"],
  },
  "pt-BR": {
    ping: ["Credencial de voz", "Canal de voz", "Vínculo ativo no Space", "Credencial emitida", "Verificado na emissão"],
    rocket: ["Revisão de dependências", "SDK Cosmic obsoleto", "Runtime público: payload + fallback local", "Migração histórica: fetch nativo", "Mudança ilustrada; não é trecho de código"],
    motion: ["Estudo de movimento", "Reconstrução do eclipse", "Movimento contínuo", "Quadro sob demanda", "Ilustração do comportamento com movimento reduzido"],
  },
} as const;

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
        <EclipseStage />
        <EclipsePhases continuous={motion[2]} onDemand={motion[3]} />
        <figcaption>{motion[4]}</figcaption>
      </figure>
    </div>
  );
}
