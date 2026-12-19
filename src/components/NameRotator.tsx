'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const NAMES = [
  { text: 'divyanshu', lang: 'en' },
  { text: 'दिव्यांशु', lang: 'hi' },
  { text: 'दिव्यांशुः', lang: 'sa' },
  { text: 'ದಿವ್ಯಾಂಶು', lang: 'kn' },
  { text: 'ディヴィヤンシュ', lang: 'ja' },
] as const;

// How long each name stays on screen, including its transition.
const HOLD_MS = 3000;

/**
 * The name, rotating between English, Hindi, Sanskrit, Kannada and Japanese.
 *
 * Every version sits in the same grid cell, so the widest one reserves the
 * space and the heading never shifts. Only opacity and transform animate.
 * Screen readers get the English name once. With reduced motion it stays
 * on the English name.
 */
export default function NameRotator({ className = '' }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  // Number of transitions so far; the active and previous names follow from it.
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => {
      // Hold still while the tab is hidden, so it resumes where it was.
      if (!document.hidden) setStep((s) => s + 1);
    }, HOLD_MS);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  const shown = reduceMotion ? 0 : step % NAMES.length;
  const previous = reduceMotion || step === 0 ? null : (step - 1) % NAMES.length;

  return (
    <span className={`name-rotator inline-grid items-baseline align-baseline ${className}`}>
      <span className="sr-only">{NAMES[0].text}</span>
      {NAMES.map((name, i) => {
        const state = i === shown ? 'active' : i === previous ? 'exit' : 'enter';
        return (
          <span
            key={name.lang}
            lang={name.lang}
            aria-hidden="true"
            data-state={state}
            className="name-rotator-item col-start-1 row-start-1 whitespace-nowrap"
          >
            {name.text}
          </span>
        );
      })}
    </span>
  );
}
