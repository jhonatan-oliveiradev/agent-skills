import type { Locale } from "@/lib/locales";

const workshop = {
  "pt-BR": {
    label: "Amostra ilustrativa",
    frontend: {
      title: "Uma interface, três estados",
      brief: "Padronizar a ação principal sem perder os estados de foco e carregamento.",
      steps: ["Pedido", "Método", "Entrega"],
      method: "Definir tokens, estados e regras de uso.",
      output: "Componente pronto para revisão.",
      states: ["Padrão", "Foco", "Carregando"],
      action: "Continuar",
    },
    motion: {
      title: "Uma transição em três tempos",
      frames: ["01 · Origem", "02 · Travessia", "03 · Repouso"],
      outcome: "Sem movimento: mostrar o estado final direto.",
    },
    security: {
      title: "Revisão de acesso",
      rows: [["Ator", "Membro do projeto"], ["Recurso", "Documento do projeto"], ["Regra", "Verificar o vínculo antes de liberar a leitura"]],
      outcome: "Teste: sem vínculo ativo, o acesso é negado.",
    },
  },
  en: {
    label: "Illustrative sample",
    frontend: {
      title: "One interface, three states",
      brief: "Standardize the primary action without losing focus or loading states.",
      steps: ["Brief", "Method", "Output"],
      method: "Define tokens, states, and usage rules.",
      output: "A component ready for review.",
      states: ["Default", "Focus", "Loading"],
      action: "Continue",
    },
    motion: {
      title: "A transition in three beats",
      frames: ["01 · Start", "02 · Travel", "03 · Rest"],
      outcome: "Reduced motion: show the final state directly.",
    },
    security: {
      title: "Access review",
      rows: [["Actor", "Project member"], ["Resource", "Project document"], ["Rule", "Verify membership before allowing read access"]],
      outcome: "Test: deny access without active membership.",
    },
  },
} as const;

export function PackWorkshop({ slug, locale }: Readonly<{ slug: string; locale: Locale }>) {
  const { label, frontend, motion, security } = workshop[locale];

  if (slug === "frontend-product") return (
    <figure className="pack-workshop pack-workshop--frontend">
      <figcaption><span>{label}</span><strong>{frontend.title}</strong></figcaption>
      <dl className="pack-workshop__path">
        {[frontend.brief, frontend.method, frontend.output].map((entry, index) => (
          <div key={entry}><dt>{frontend.steps[index]}</dt><dd>{entry}</dd></div>
        ))}
      </dl>
      <div className="pack-workshop__states">
        {frontend.states.map((state, index) => (
          <div key={state} className={`pack-workshop__state pack-workshop__state--${index}`}>
            <span>{state}</span>
            <strong>{index === 2 ? state : frontend.action}{index === 2 && <i aria-hidden="true" />}</strong>
          </div>
        ))}
      </div>
    </figure>
  );

  if (slug === "motion") return (
    <figure className="pack-workshop pack-workshop--motion">
      <figcaption><span>{label}</span><strong>{motion.title}</strong></figcaption>
      <ol className="pack-workshop__frames">
        {motion.frames.map((frame, index) => (
          <li key={frame}>
            <svg viewBox="0 0 118 74" fill="none" aria-hidden="true">
              <rect x="9" y="10" width="100" height="54" rx="4" stroke="currentColor" strokeOpacity=".55" />
              <path d="M19 21h80M19 55h80" stroke="currentColor" strokeOpacity=".4" />
              <path d="M23 44h72" stroke="currentColor" strokeOpacity=".36" strokeDasharray="3 3" />
              <rect className="pack-workshop__moving-part" x={index === 0 ? 22 : index === 1 ? 42 : 65} y={index === 1 ? 28 : 34} width={index === 1 ? 33 : 30} height="18" rx="3" />
            </svg>
            <span>{frame}</span>
          </li>
        ))}
      </ol>
      <p>{motion.outcome}</p>
    </figure>
  );

  if (slug !== "application-security") return null;

  return (
    <figure className="pack-workshop pack-workshop--security">
      <figcaption><span>{label}</span><strong>{security.title}</strong></figcaption>
      <dl className="pack-workshop__review">
        {security.rows.map(([kind, text]) => <div key={kind}><dt>{kind}</dt><dd>{text}</dd></div>)}
      </dl>
      <p>{security.outcome}</p>
    </figure>
  );
}
