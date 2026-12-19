"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useState } from "react";
import styles from "./agent-skill-index.module.css";

type Locale = "en" | "pt-BR";
type Skill = Readonly<{ slug: string; displayName: string; href: Route }>;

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
  const labels = copy[locale];
  const active = skills[selected];

  if (!active) return null;

  return (
    <div className={styles.index}>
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
              onClick={() => setSelected(index)}
            >
              <span className={styles.number}>{plate(index)}</span>
              <span className={styles.title}>{skill.displayName}</span>
            </button>
          </li>
        ))}
      </ol>
      <figure className={styles.stage} id="skill-art-stage">
        <div className={styles.view} data-gallery-stage-art aria-hidden="true">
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
                sizes="(max-width: 760px) 260px, 330px"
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
