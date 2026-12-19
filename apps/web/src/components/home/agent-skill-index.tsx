"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { useState } from "react";
import styles from "./agent-skill-index.module.css";

type Locale = "en" | "pt-BR";
type Skill = Readonly<{ slug: string; displayName: string; primaryBenefit: string; category: string; href: Route }>;

const copy = {
  en: { exhibition: "Pieces from the collection", preview: "Preview", open: "Open skill", sphere: "Armillary sphere", column: "Fragment of a column", knight: "Chess knight" },
  "pt-BR": { exhibition: "Peças da coleção", preview: "Prévia", open: "Abrir skill", sphere: "Esfera armilar", column: "Fragmento de coluna", knight: "Cavalo de xadrez" },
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
              onFocus={() => setSelected(index)}
              onClick={() => setSelected(index)}
            >
              <span className={styles.number}>{plate(index)}</span>
              <span className={styles.entry}>
                <span className={styles.category}>{skill.category}</span>
                <span className={styles.title}>{skill.displayName}</span>
                <span className={styles.benefit}>{skill.primaryBenefit}</span>
              </span>
            </button>
            <Link className={styles.open} href={skill.href} aria-label={`${labels.open}: ${skill.displayName}`} onFocus={() => setSelected(index)}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M4 14L14 4M6 4h8v8" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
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
                sizes="(max-width: 760px) 260px, 330px"
                alt=""
                unoptimized
              />
            );
          })}
        </div>
        <figcaption className={styles.caption}>
          <span>{labels.exhibition}</span>
          <span>{plate(selected)} / {pieceFor(active.slug) ? labels[pieceFor(active.slug)] : active.displayName}</span>
        </figcaption>
      </figure>
    </div>
  );
}
