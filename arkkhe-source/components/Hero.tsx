'use client';

import { useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'framer-motion';
import PhoneLayer from './PhoneLayer';

type HeroProps = {
  /** Optional label for the primary scroll-to-features button. */
  ctaLabel?: string;
};

const moments = [
  { chip: 'Tarefa', line: 'Escolha o que vem primeiro.' },
  { chip: 'Tempo', line: 'Defina o tempo da sua sessão.' },
  { chip: 'Apps', line: 'Os aplicativos escolhidos ficam bloqueados.' },
  { chip: 'Bloqueio', line: 'Um espaço com menos distrações.' },
  { chip: 'Sessão', line: 'Seu foco, no tempo que você definiu.' },
  { chip: 'Contagem', line: 'Acompanhe o tempo da sessão.' },
  { chip: 'Depois', line: 'Os aplicativos voltam a ficar disponíveis depois.' },
  { chip: 'Só depois', line: 'Faça agora. Acesse de novo só depois.' },
];

function MovingSideText({ reduced }: { reduced: boolean | null }) {
  const copy = 'FOCO · ESCOLHA · PAUSE · SÓ DEPOIS · ';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-5 left-0 z-0 w-9 overflow-hidden text-[#171513]/45 sm:w-10">
      <motion.div
        className="display flex flex-col whitespace-nowrap text-xl font-medium uppercase tracking-[.12em] sm:text-2xl"
        style={{ writingMode: 'vertical-rl' }}
        animate={reduced ? undefined : { y: ['0%', '-50%'] }}
        transition={reduced ? undefined : { duration: 22, repeat: Infinity, ease: 'linear' }}
      >
        <span>{copy}</span>
        <span>{copy}</span>
      </motion.div>
    </div>
  );
}

/**
 * Só Depois's editorial hero. The 3D handset is the central visual; side copy
 * keeps to its own lanes so neither the phone nor the product message is obscured.
 */
export default function Hero({ ctaLabel = 'Ver como funciona' }: HeroProps) {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
  const activeMoment = moments[active];

  const scrollToFeatures = () => {
    const isCompact = window.matchMedia('(max-width: 1023px)').matches;
    document.getElementById(isCompact ? 'sodepois-features-mobile' : 'sodepois-features')?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  };

  return (
    <>
      {/* Wide layout: clear editorial columns around the centered handset. */}
      <section
        className="relative mx-auto hidden min-h-[100svh] w-full flex-col overflow-hidden px-[clamp(28px,6vw,112px)] pb-7 pt-8 text-[#171513] lg:flex"
        aria-labelledby="sodepois-title-desktop"
      >
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[.2em] text-[#171513]/65">
          <span className="techno">Só Depois</span>
          <span className="techno">Um app para escolher o foco</span>
        </div>

        <div className="grid flex-1 grid-cols-[minmax(0,1fr)_minmax(280px,1.2fr)_minmax(0,1fr)] items-center gap-[clamp(16px,2.5vw,48px)] py-8">
          <div className="relative z-20 min-w-0">
            <p className="techno mb-6 text-xs uppercase tracking-[.22em] text-[#171513]/55">FOCO, DO SEU JEITO</p>
            <h1 id="sodepois-title-desktop" className="display text-[clamp(3.25rem,6.1vw,7.7rem)] font-medium leading-[.8] tracking-[-.075em]">
              <span className="block">Faça</span>
              <span className="ml-[.45em] block">agora.</span>
              <span className="block">Acesse</span>
              <span className="ml-[.25em] block italic text-[#FF5A1F]">só depois.</span>
            </h1>
            <p className="mt-7 max-w-[29rem] text-[clamp(.9rem,1.15vw,1.1rem)] leading-relaxed text-[#171513]/70">
              Escolha uma tarefa e um tempo. Durante a sessão, os aplicativos selecionados ficam bloqueados.
            </p>
          </div>

          <div className="relative flex h-[min(68svh,700px)] min-w-0 items-center justify-center">
            <MovingSideText reduced={reduceMotion} />
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-0 w-9 overflow-hidden text-[#FF5A1F]/65 sm:w-10">
              <motion.div
                className="display flex flex-col whitespace-nowrap text-xl font-medium uppercase tracking-[.12em] sm:text-2xl"
                style={{ writingMode: 'vertical-rl' }}
                animate={reduceMotion ? undefined : { y: ['-50%', '0%'] }}
                transition={reduceMotion ? undefined : { duration: 26, repeat: Infinity, ease: 'linear' }}
              >
                <span>FAÇA · AGORA · ACESSE · </span>
                <span>FAÇA · AGORA · ACESSE · </span>
              </motion.div>
            </div>
            <PhoneLayer className="relative z-10 aspect-[.48] h-full max-h-[700px] w-auto max-w-full opacity-100" />
          </div>

          <div className="relative z-20 min-w-0">
            <div className="mb-6 flex items-start gap-4">
              <span className="techno mt-1 text-[11px] tracking-[.18em] text-[#171513]/45">PASSO</span>
              <div className="relative min-h-[88px] flex-1 overflow-hidden border-b border-[#171513]/25 pb-4">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduceMotion ? 0 : -14 }}
                    transition={{ duration: reduceMotion ? 0 : 0.28 }}
                    className="display text-[clamp(1.5rem,2.3vw,2.3rem)] leading-tight tracking-[-.04em]"
                  >
                    <span className="mr-2 text-[#171513]/40">{String(active + 1).padStart(2, '0')}</span>
                    {activeMoment.line}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div id="sodepois-features" className="mb-7 flex flex-wrap gap-2" aria-label="Etapas e recursos">
              {moments.map((moment, index) => (
                <button
                  type="button"
                  key={moment.chip}
                  className={`chip rounded-full border px-3 py-2 text-[11px] transition-colors ${active === index ? 'border-[#FF5A1F] bg-[#FF5A1F] text-[#171513]' : 'border-[#171513]/30 text-[#171513]/75 hover:border-[#171513] hover:text-[#171513]'}`}
                  aria-pressed={active === index}
                  onClick={() => setActive(index)}
                >
                  {moment.chip}
                </button>
              ))}
            </div>

            <button type="button" className="pill-btn group inline-flex items-center gap-4 rounded-full bg-[#FF5A1F] px-6 py-3.5 text-sm font-medium text-[#171513] transition-transform hover:scale-[1.02]" onClick={scrollToFeatures}>
              {ctaLabel}
              <motion.span
                aria-hidden="true"
                animate={reduceMotion ? undefined : { x: [0, 5, 0] }}
                transition={reduceMotion ? undefined : { duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                ↗
              </motion.span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] uppercase tracking-[.2em] text-[#171513]/50">
          <span>Escolha · defina · concentre-se</span>
          <span className="inline-flex items-center gap-3"><span className="h-px w-12 bg-[#171513]/45" /> Role para explorar</span>
        </div>
      </section>

      {/* Compact layout: phone stays central, with its own narrow moving text rails. */}
      <section className="relative flex min-h-[100svh] flex-col overflow-hidden px-5 pb-7 pt-24 text-[#171513] lg:hidden" aria-labelledby="sodepois-title-mobile">
        <div className="relative z-10 flex items-center justify-between text-[10px] uppercase tracking-[.18em] text-[#171513]/65">
          <span className="techno">Só Depois</span>
          <span className="techno">FOCO, DO SEU JEITO</span>
        </div>

        <div className="relative z-10 mt-6">
          <h1 id="sodepois-title-mobile" className="display text-[clamp(2.35rem,10.5vw,4rem)] font-medium leading-[.95] tracking-[-.065em]">
            <span className="block">Faça agora.</span>
            <span className="block">Acesse <span className="italic text-[#FF5A1F]">só depois.</span></span>
          </h1>
        </div>

        <div className="relative mx-auto my-5 flex h-[min(52svh,470px)] w-full max-w-[420px] items-center justify-center">
          <MovingSideText reduced={reduceMotion} />
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-5 right-0 z-0 w-9 overflow-hidden text-[#FF5A1F]/65 sm:w-10">
            <motion.div
              className="display flex flex-col whitespace-nowrap text-xl font-medium uppercase tracking-[.12em] sm:text-2xl"
              style={{ writingMode: 'vertical-rl' }}
              animate={reduceMotion ? undefined : { y: ['-50%', '0%'] }}
              transition={reduceMotion ? undefined : { duration: 26, repeat: Infinity, ease: 'linear' }}
            >
              <span>FAÇA · AGORA · ACESSE · </span>
              <span>FAÇA · AGORA · ACESSE · </span>
            </motion.div>
          </div>
          <PhoneLayer className="relative z-10 aspect-[.48] h-[min(52svh,470px)] max-h-full w-auto max-w-[72vw] opacity-100" />
        </div>

        <div className="relative z-10 mt-auto">
          <p className="mb-6 max-w-sm text-sm leading-relaxed text-[#171513]/70">Escolha uma tarefa e um tempo. Durante a sessão, os aplicativos selecionados ficam bloqueados.</p>
          <div className="mb-5 min-h-20 border-b border-[#171513]/25 pb-4">
            <div className="techno mb-2 text-[10px] uppercase tracking-[.18em] text-[#171513]/45">PASSO {String(active + 1).padStart(2, '0')} / 08</div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={active}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduceMotion ? 0 : -10 }}
                transition={{ duration: reduceMotion ? 0 : 0.24 }}
                className="display text-2xl tracking-[-.035em]"
              >
                {activeMoment.line}
              </motion.p>
            </AnimatePresence>
          </div>
          <div id="sodepois-features-mobile" className="mb-6 flex flex-wrap gap-2" aria-label="Etapas e recursos">
            {moments.map((moment, index) => (
              <button
                type="button"
                key={moment.chip}
                className={`chip rounded-full border px-3.5 py-2 text-xs transition-colors ${active === index ? 'border-[#FF5A1F] bg-[#FF5A1F] text-[#171513]' : 'border-[#171513]/30 text-[#171513]/75 active:bg-[#171513]/15'}`}
                aria-pressed={active === index}
                onClick={() => setActive(index)}
              >
                {moment.chip}
              </button>
            ))}
          </div>
          <button type="button" className="pill-btn group inline-flex items-center gap-4 rounded-full bg-[#FF5A1F] px-6 py-3.5 text-sm font-medium text-[#171513]" onClick={scrollToFeatures}>
            {ctaLabel}
            <motion.span
              aria-hidden="true"
              animate={reduceMotion ? undefined : { x: [0, 4, 0] }}
              transition={reduceMotion ? undefined : { duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              ↗
            </motion.span>
          </button>
        </div>
        <div className="relative z-10 mt-10 flex items-center gap-3 text-[10px] uppercase tracking-[.18em] text-[#171513]/50">
          <span className="h-px w-10 bg-[#171513]/45" /> Role para explorar
        </div>
      </section>
    </>
  );
}
