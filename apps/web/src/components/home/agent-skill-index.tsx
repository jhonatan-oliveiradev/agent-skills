"use client";

import { CatalogRecencyBadge } from "@/components/catalog-recency-badge";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useRef, useState } from "react";
import { useScrollSteps } from "./cinema/use-scroll-steps";
import styles from "./agent-skill-index.module.css";

type Locale = "en" | "pt-BR";
type Skill = Readonly<{ slug: string; displayName: string; href: Route; publishedAt?: string; updatedAt?: string }>;

const copy = {
  en: { preview: "Preview", open: "Open skill" },
  "pt-BR": { preview: "Prévia", open: "Abrir skill" },
} as const;

const pieces = {
  "designing-ui-systems": "sphere",
  "building-premium-nextjs-interfaces": "column",
  "craft-premium-motion": "knight",
} as const;

function pieceFor(slug: string) {
  return pieces[slug as keyof typeof pieces];
}

const plate = (index: number) => String(index + 1).padStart(2, "0");

export function AgentSkillIndex({ skills, locale }: Readonly<{ skills: Skill[]; locale: Locale }>) {
  const [selected, setSelected] = useState(0);
  const scope = useRef<HTMLDivElement>(null);
  const goTo = useScrollSteps(scope, skills.length, setSelected);
  const labels = copy[locale];
  const active = skills[selected];

  if (!active) return null;

  return (
    <div className={styles.index} ref={scope}>
      <ol className={styles.rows}>
        {skills.map((skill, index) => (
          <li key={skill.slug} className={styles.row} data-active={selected === index} onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setSelected(index);
          }}>
            <button
              className={styles.preview}
              type="button"
              aria-label={`${labels.preview}: ${skill.displayName}`}
              aria-pressed={selected === index}
              aria-controls="skill-art-stage"
              onClick={() => { setSelected(index); goTo(index); }}
            >
              <span className={styles.number}>{plate(index)}</span>
              <span className={styles.title}><CatalogRecencyBadge item={skill} locale={locale} />{skill.displayName}</span>
            </button>
          </li>
        ))}
      </ol>
      <figure className={styles.stage} id="skill-art-stage">
        <div className={styles.view} aria-hidden="true">
          {skills.map((skill, index) => {
            const piece = pieceFor(skill.slug);
            if (!piece) return null;

            return (
              <Image
                key={skill.slug}
                className={styles.art}
                data-active={selected === index}
                src={`/images/agent-skill-index/${piece}.webp`}
                fill
                sizes="(max-width: 999px) 80vw, 50vw"
                alt=""
                unoptimized
              />
            );
          })}
        </div>
      </figure>
      <Link className={styles.detail} href={active.href} aria-label={`${labels.open}: ${active.displayName}`}>
        {labels.open}
      </Link>
    </div>
  );
}
