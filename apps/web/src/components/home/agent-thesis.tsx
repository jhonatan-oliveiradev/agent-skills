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
    <section className="sg-request" data-tone="dark" data-stage aria-labelledby="thesis-title">
      <div className="sg-request__stage">
        <div className="sg-request__copy">
          <h2 id="thesis-title"><span className="sg-request__a">{copy.headingA}</span>{" "}<span className="sg-request__b">{copy.headingB}</span></h2>
          <dl className="sg-request__folio">
            <div><dt>{copy.briefLabel}</dt><dd>{copy.brief}</dd></div>
            <div><dt>{copy.methodLabel}</dt><dd>{copy.method}</dd></div>
          </dl>
          <div className="sg-request__note">
            <p>{copy.observation}</p>
            <a className="sg-link" href="#product-demo">{copy.next}</a>
          </div>
        </div>
        <div className="sg-request__hand" aria-hidden="true">
          <Image src="/agent-thesis/hand-cobalt.webp" fill sizes="(max-width: 999px) 80vw, 60vw" alt="" />
          <span className="sg-request__cube" />
        </div>
      </div>
    </section>
  );
}
