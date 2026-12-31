"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/lib/locales";
import styles from "./agent-method.module.css";

import { methodCopy } from "./agent-method-copy";
import { useScrollSteps } from "./cinema/use-scroll-steps";

const assets = ["sphere", "column", "knight"] as const;

export function AgentMethod({ locale }: Readonly<{ locale: Locale }>) {
  const copy = methodCopy[locale];
  const base = useId();
  const [step, setStep] = useState(0);
  const [opened, setOpened] = useState(false);
  const scope = useRef<HTMLDivElement>(null);
  const motionLayer = useRef<HTMLDivElement>(null);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  useGSAP(() => {
    if (!motionLayer.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (step === 0 && !opened) return;
    gsap.fromTo(motionLayer.current, { y: 8, opacity: .3 }, {
      y: 0, opacity: 1, duration: .48, ease: "power3.out", clearProps: "opacity,transform",
    });
  }, { scope, dependencies: [step, opened], revertOnUpdate: true });

  function show(index: number) {
    setStep(index);
    setOpened(false);
  }

  const goTo = useScrollSteps(scope, 3, show);

  function select(index: number) {
    show(index);
    goTo(index);
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const moves: Record<string, number> = { ArrowRight: (index + 1) % 3, ArrowLeft: (index + 2) % 3, Home: 0, End: 2 };
    const next = moves[event.key];
    if (typeof next !== "number") return;
    event.preventDefault();
    select(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className={styles.engine} ref={scope}>
      <div className={styles.tabs} role="tablist" aria-label={copy.title}>
        {copy.steps.map(([name], index) => (
          <button
            type="button" role="tab" key={name}
            id={`${base}-tab-${index}`} aria-controls={`${base}-panel-${index}`}
            aria-selected={index === step} tabIndex={index === step ? 0 : -1}
            ref={(el) => { tabs.current[index] = el; }}
            onClick={() => select(index)} onKeyDown={(event) => onTabKey(event, index)}
          >
            <span aria-hidden="true">0{index + 1}</span>{name}
          </button>
        ))}
      </div>
      {copy.steps.map(([name, description], index) => (
        <div key={name} role="tabpanel" id={`${base}-panel-${index}`} aria-labelledby={`${base}-tab-${index}`}
          hidden={index !== step} tabIndex={index === 2 ? undefined : 0} className={styles.panel}>
          {index === step && <>
            <div className={styles.table} data-method-table data-stage={index}>
              <div className={styles.motionLayer} ref={motionLayer}>
                <div className={styles.artifact} hidden={index === 2 && opened}>
                  <div className={styles.artifactCopy}>
                    <span className={styles.artifactTitle}>{copy.archive}</span>
                    <div className={styles.actions}>
                      {index < 2 && <span className={styles.sample}>{copy.explore}</span>}
                      {index < 2 && <span className={styles.secondary}>{copy.about}</span>}
                    </div>
                  </div>
                  <div className={styles.engraving} aria-hidden="true">
                    <Image src="/images/agent-skill-index/sphere.webp" fill sizes="(max-width: 600px) 32vw, 280px" alt="" unoptimized />
                  </div>
                </div>
                {index === 2 && <div className={styles.result} hidden={!opened}>
                  {assets.map((asset, i) => <div className={styles.plate} key={asset}>
                    <Image src={`/images/agent-skill-index/${asset}.webp`} width={152} height={160} alt={copy.pieces[i]} unoptimized />
                  </div>)}
                </div>}
              </div>
              {index === 2 && <div className={styles.liveControl} data-opened={opened}>
                <button type="button" onClick={() => setOpened((value) => !value)}>
                  {opened ? copy.return : copy.explore}
                </button>
                <span className={styles.visuallyHidden} role="status">{opened ? copy.opened : ""}</span>
              </div>}
            </div>
            <p className={styles.note}>{description}</p>
          </>}
        </div>
      ))}
      <Link className={styles.link} href={`/${locale}/skills/designing-ui-systems` as Route}>{copy.skill}</Link>
    </div>
  );
}
