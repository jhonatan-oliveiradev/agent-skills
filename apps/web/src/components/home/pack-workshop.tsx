"use client";

import gsap from "gsap";
import { useEffect, useId, useRef, useState } from "react";
import type { Locale } from "@/lib/locales";
import { ButtonPlate, ExposurePlate, TemplePlate } from "./pack-plates";

const workshop = {
  "pt-BR": {
    frontend: {
      title: "Uma interface, três estados",
      brief: "Padronizar a ação principal sem perder os estados de foco e carregamento.",
      steps: ["Pedido", "Método", "Entrega"],
      method: "Definir tokens, estados e regras de uso.",
      output: "Componente pronto para revisão.",
      states: ["Padrão", "Foco", "Carregando"],
      action: "Continuar",
      notes: ["Rótulo", "Superfície", "Anel de foco", "Área de toque", "Grade de 8 px"],
    },
    motion: {
      title: "Uma transição em três tempos",
      timeline: "Progresso da transição", play: "Reproduzir", stop: "Pausar",
      outcome: "Sem movimento: mostrar o estado final direto.",
    },
    security: {
      title: "Revisão de acesso",
      rows: [["Recurso", "Documento do projeto"], ["Regra", "Liberar a leitura só a membros ativos"]],
      actors: ["Membro ativo", "Sem vínculo"], result: ["Leitura permitida", "Leitura negada"],
    },
  },
  en: {
    frontend: {
      title: "One interface, three states",
      brief: "Standardize the primary action without losing focus or loading states.",
      steps: ["Brief", "Method", "Output"],
      method: "Define tokens, states, and usage rules.",
      output: "A component ready for review.",
      states: ["Default", "Focus", "Loading"],
      action: "Continue",
      notes: ["Label", "Surface", "Focus ring", "Touch target", "8 px grid"],
    },
    motion: {
      title: "A transition in three beats",
      timeline: "Transition progress", play: "Play", stop: "Pause",
      outcome: "Reduced motion: show the final state directly.",
    },
    security: {
      title: "Access review",
      rows: [["Resource", "Project document"], ["Rule", "Allow reads only for active members"]],
      actors: ["Active member", "No membership"], result: ["Read allowed", "Read denied"],
    },
  },
} as const;

type PackCopy = (typeof workshop)[Locale];

function FrontendSpecimen({ copy }: { copy: PackCopy["frontend"] }) {
  const [state, setState] = useState(1);
  return <>
    <figcaption>{copy.title}</figcaption>
    <ButtonPlate state={state} action={copy.action} notes={copy.notes} />
    <dl className="pack-workshop__path">
      {[copy.brief, copy.method, copy.output].map((entry, i) => (
        <div key={entry}><dt>{copy.steps[i]}</dt><dd>{entry}</dd></div>
      ))}
    </dl>
    <div className="pack-workshop__controls">
      <div className="pack-workshop__choices">
        {copy.states.map((label, i) => (
          <button type="button" key={label} aria-pressed={state === i} onClick={() => setState(i)}>{label}</button>
        ))}
      </div>
      <div className="pack-workshop__button-sample" data-specimen-state={state} role="status">
        {state === 2 ? copy.states[2] : copy.action}
        {state === 2 && <i aria-hidden="true" />}
      </div>
    </div>
  </>;
}

function MotionSpecimen({ copy }: { copy: PackCopy["motion"] }) {
  const id = useId();
  const tween = useRef<gsap.core.Tween | null>(null);
  const [progress, setProgress] = useState(.5);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function onPreferenceChange() {
      if (!reduced.matches || !tween.current?.isActive()) return;
      tween.current.kill();
      setProgress(1);
      setPlaying(false);
    }
    reduced.addEventListener("change", onPreferenceChange);
    return () => {
      reduced.removeEventListener("change", onPreferenceChange);
      tween.current?.kill();
    };
  }, []);

  function play() {
    if (playing) {
      tween.current?.kill();
      setPlaying(false);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }
    const playhead = { progress: progress >= 1 ? 0 : progress };
    setPlaying(true);
    tween.current = gsap.to(playhead, {
      progress: 1, duration: Math.max(.12, (1 - playhead.progress) * 1.1), ease: "none",
      onUpdate: () => setProgress(playhead.progress), onComplete: () => setPlaying(false),
    });
  }
  return <>
    <figcaption>{copy.title}</figcaption>
    <ExposurePlate progress={progress} />
    <div className="pack-workshop__controls">
      <div className="pack-workshop__scrub">
        <button type="button" onClick={play}>{playing ? copy.stop : copy.play}</button>
        <label className="sr-only" htmlFor={id}>{copy.timeline}</label>
        <input id={id} type="range" min="0" max="100" value={Math.round(progress * 100)} onChange={(event) => {
          tween.current?.kill();
          setPlaying(false);
          setProgress(Number(event.currentTarget.value) / 100);
        }} />
      </div>
      <p className="pack-workshop__note">{copy.outcome}</p>
    </div>
  </>;
}

function AccessSpecimen({ copy }: { copy: PackCopy["security"] }) {
  const [actor, setActor] = useState(0);
  return <>
    <figcaption>{copy.title}</figcaption>
    <TemplePlate allowed={actor === 0} notes={copy.rows.map(([kind]) => kind)} />
    <dl className="pack-workshop__path">
      {copy.rows.map(([kind, text]) => <div key={kind}><dt>{kind}</dt><dd>{text}</dd></div>)}
    </dl>
    <div className="pack-workshop__controls">
      <div className="pack-workshop__choices">
        {copy.actors.map((label, i) => (
          <button type="button" key={label} aria-pressed={actor === i} onClick={() => setActor(i)}>{label}</button>
        ))}
      </div>
      <p className="pack-workshop__access" role="status">{copy.result[actor]}</p>
    </div>
  </>;
}

export function PackWorkshop({ slug, locale }: Readonly<{ slug: string; locale: Locale }>) {
  const copy = workshop[locale];
  return (
    <figure className="pack-workshop">
      <div className="pack-workshop__specimen" data-plate={slug}>
        {slug === "frontend-product" ? <FrontendSpecimen copy={copy.frontend} />
          : slug === "motion" ? <MotionSpecimen copy={copy.motion} />
          : <AccessSpecimen copy={copy.security} />}
      </div>
    </figure>
  );
}
