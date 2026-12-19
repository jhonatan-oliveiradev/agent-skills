import Image from "next/image";
import type { Locale } from "@/lib/locales";

const thesisCopy = {
  "pt-BR": {
    headingA: "O pedido diz o quê.",
    headingB: "A skill orienta como.",
    observation: "Um pedido dá a direção. Uma skill documenta o que investigar, quais limites respeitar e o que conferir antes da entrega.",
    briefLabel: "O pedido",
    brief: "“Melhore esta tela.”",
    methodLabel: "O método",
    method: "Revise a hierarquia e os estados da interface. Faça os ajustes e confira contraste e navegação por teclado.",
    next: "Ver o método em prática",
  },
  en: {
    headingA: "The brief says what.",
    headingB: "The skill guides how.",
    observation: "A brief sets the direction. A skill documents what to investigate, which constraints matter, and what to check before handing the work back.",
    briefLabel: "The brief",
    brief: "“Improve this screen.”",
    methodLabel: "The method",
    method: "Review the visual hierarchy and interface states. Make the changes, then check contrast and keyboard navigation.",
    next: "See the method in practice",
  },
} as const;

export function AgentThesis({ locale }: Readonly<{ locale: Locale }>) {
  const copy = thesisCopy[locale];

  return (
    <section className="product-thesis agent-thesis" aria-labelledby="thesis-title">
      <span className="agent-gallery-pattern agent-gallery-pattern--thesis" data-gallery-pattern aria-hidden="true" />
      <div className="product-shell agent-thesis__inner">
        <div className="agent-thesis__copy">
          <h2 id="thesis-title"><span>{copy.headingA}</span>{" "}<span>{copy.headingB}</span></h2>
          <p className="agent-thesis__observation">{copy.observation}</p>
          <dl className="agent-thesis__folio">
            <div><dt>{copy.briefLabel}</dt><dd>{copy.brief}</dd></div>
            <div><dt>{copy.methodLabel}</dt><dd>{copy.method}</dd></div>
          </dl>
          <a className="agent-thesis__next" href="#product-demo">
            {copy.next}
            <svg aria-hidden="true" width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor"><path d="M6.5 1.5v9m-4-4 4 4 4-4" /></svg>
          </a>
        </div>
        <div className="agent-thesis__art" aria-hidden="true">
          <Image src="/agent-thesis/hand-cobalt.webp" fill sizes="(max-width: 760px) 80vw, (max-width: 1240px) 40vw, 490px" alt="" />
        </div>
      </div>
    </section>
  );
}
