import Image from "next/image";
import type { Locale } from "@/lib/locales";

const thesisCopy = {
  "pt-BR": {
    chapter: "01 / A TESE",
    headingA: "O pedido diz o quê.",
    headingB: "A skill orienta como.",
    observation: "Um pedido dá a direção. Uma skill documenta o que investigar, quais limites respeitar e o que conferir antes da entrega.",
    example: "EXEMPLO ILUSTRATIVO",
    briefLabel: "O pedido",
    brief: "“Melhore esta tela.”",
    methodLabel: "O método",
    method: "Revise a hierarquia e os estados da interface. Faça os ajustes e confira contraste e navegação por teclado.",
    next: "Ver o método em prática",
    art: "01 / PEDRA E LÓGICA",
  },
  en: {
    chapter: "01 / THE THESIS",
    headingA: "The brief says what.",
    headingB: "The skill guides how.",
    observation: "A brief sets the direction. A skill documents what to investigate, which constraints matter, and what to check before handing the work back.",
    example: "ILLUSTRATIVE EXAMPLE",
    briefLabel: "The brief",
    brief: "“Improve this screen.”",
    methodLabel: "The method",
    method: "Review the visual hierarchy and interface states. Make the changes, then check contrast and keyboard navigation.",
    next: "See the method in practice",
    art: "01 / STONE AND LOGIC",
  },
} as const;

export function AgentThesis({ locale }: Readonly<{ locale: Locale }>) {
  const copy = thesisCopy[locale];

  return (
    <section className="product-thesis agent-thesis" aria-labelledby="thesis-title">
      <div className="agent-thesis__threshold" aria-hidden="true"><span /></div>
      <div className="product-shell agent-thesis__inner">
        <div className="agent-thesis__copy">
          <p className="agent-thesis__eyebrow">{copy.chapter}</p>
          <h2 id="thesis-title"><span>{copy.headingA}</span>{" "}<span>{copy.headingB}</span></h2>
          <p className="agent-thesis__observation">{copy.observation}</p>
          <p className="agent-thesis__example-label">{copy.example}</p>
          <dl className="agent-thesis__folio">
            <div><dt>{copy.briefLabel}</dt><dd>{copy.brief}</dd></div>
            <div><dt>{copy.methodLabel}</dt><dd>{copy.method}</dd></div>
          </dl>
          <a className="agent-thesis__next" href="#product-demo">
            {copy.next}
            <svg aria-hidden="true" width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor"><path d="M6.5 1.5v9m-4-4 4 4 4-4" /></svg>
          </a>
        </div>
        <figure className="agent-thesis__art">
          <Image src="/agent-thesis/hand-cobalt.webp" fill sizes="(max-width: 760px) 80vw, (max-width: 1240px) 40vw, 490px" alt="" />
          <figcaption aria-hidden="true">{copy.art}</figcaption>
        </figure>
      </div>
    </section>
  );
}
