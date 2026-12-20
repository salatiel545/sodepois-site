'use client';

import { useState, type CSSProperties } from 'react';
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

/**
 * Só Depois's editorial hero. The app-root HandLayer provides the only backdrop.
 * The primary button scrolls to the interactive feature chips.
 */
export default function Hero({ ctaLabel = 'Ver como funciona' }: HeroProps) {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
  const activeMoment = moments[active];

  const scrollToFeatures = () => {
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    document.getElementById(isMobile ? 'sodepois-features-mobile' : 'sodepois-features')?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  };

  return (
    <>
      {/* Desktop: 1920 × 1080 design stage scaled through --u. */}
      <section
        className="stage relative mx-auto hidden overflow-visible text-[#171513] md:block"
        aria-labelledby="sodepois-title-desktop"
        style={{
          width: 'min(100vw, 1920px)',
          height: 'calc(var(--u) * 1080)',
          '--u': 'min(1px, calc(100vw / 1920))',
        } as CSSProperties}
      >
        <PhoneLayer className="fixed right-[4vw] top-[14svh] z-0 h-[72svh] w-[30vw] opacity-20 max-lg:opacity-15" />
        <div className="container relative z-10 mx-auto flex h-full w-full flex-col justify-between px-[calc(var(--u)*112)] pt-[calc(var(--u)*200)] pb-[calc(var(--u)*48)]">
          <div className="flex items-center justify-between text-[calc(var(--u)*13)] uppercase tracking-[.2em] text-[#171513]/65">
            <span className="techno">Só Depois</span>
            <span className="techno">Um app para escolher o foco</span>
          </div>

          <div className="grid grid-cols-[1.15fr_.85fr] items-end gap-[calc(var(--u)*56)]">
            <div>
              <p className="techno mb-[calc(var(--u)*26)] text-[calc(var(--u)*13)] uppercase tracking-[.22em] text-[#171513]/55">FOCO, DO SEU JEITO</p>
              <h1 id="sodepois-title-desktop" className="display max-w-[calc(var(--u)*1000)] text-[calc(var(--u)*138)] font-medium leading-[.78] tracking-[-.075em]">
                <span className="block">Faça</span>
                <span className="ml-[.55em] block">agora.</span>
                <span className="block">Acesse</span>
                <span className="ml-[.34em] block italic text-[#FF5A1F]">só depois.</span>
              </h1>
              <p className="mt-[calc(var(--u)*38)] max-w-[calc(var(--u)*540)] text-[calc(var(--u)*18)] leading-relaxed text-[#171513]/70">
                Escolha uma tarefa e um tempo. Durante a sessão, os aplicativos selecionados ficam bloqueados.
              </p>
            </div>

            <div className="pb-[calc(var(--u)*4)]">
              <div className="mb-[calc(var(--u)*26)] flex items-center gap-[calc(var(--u)*18)]">
                <span className="techno text-[calc(var(--u)*13)] tracking-[.18em] text-[#171513]/45">PASSO</span>
                <div className="relative min-h-[calc(var(--u)*78)] flex-1 overflow-hidden border-b border-[#171513]/25 pb-[calc(var(--u)*16)]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={active}
                      initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reduceMotion ? 0 : -14 }}
                      transition={{ duration: reduceMotion ? 0 : 0.28 }}
                      className="display text-[calc(var(--u)*37)] leading-tight tracking-[-.04em]"
                    >
                      <span className="mr-[.45em] text-[#171513]/40">{String(active + 1).padStart(2, '0')}</span>
                      {activeMoment.line}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div id="sodepois-features" className="mb-[calc(var(--u)*34)] flex flex-wrap gap-[calc(var(--u)*9)]" aria-label="Etapas e recursos">
                {moments.map((moment, index) => (
                  <button
                    type="button"
                    key={moment.chip}
                    className={`chip rounded-full border px-[calc(var(--u)*15)] py-[calc(var(--u)*10)] text-[calc(var(--u)*13)] transition-colors ${active === index ? 'border-[#FF5A1F] bg-[#FF5A1F] text-[#171513]' : 'border-[#171513]/30 text-[#171513]/75 hover:border-[#171513] hover:text-[#171513]'}`}
                    aria-pressed={active === index}
                    onClick={() => setActive(index)}
                  >
                    {moment.chip}
                  </button>
                ))}
              </div>

              <button type="button" className="pill-btn group inline-flex items-center gap-4 rounded-full bg-[#FF5A1F] px-7 py-4 text-sm font-medium text-[#171513] transition-transform hover:scale-[1.02]" onClick={scrollToFeatures}>
                {ctaLabel}
                <motion.span aria-hidden="true" animate={reduceMotion ? undefined : { x: [0, 5, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}>
                  ↗
                </motion.span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-[calc(var(--u)*11)] uppercase tracking-[.2em] text-[#171513]/50">
            <span>Escolha · defina · concentre-se</span>
            <span className="inline-flex items-center gap-3"><span className="h-px w-12 bg-[#171513]/45" /> Role para explorar</span>
          </div>
        </div>
      </section>

      {/* Mobile: independent document-flow layout, not a cropped desktop stage. */}
      <section className="relative flex min-h-[100svh] flex-col justify-between overflow-visible px-5 pb-7 pt-24 text-[#171513] md:hidden" aria-labelledby="sodepois-title-mobile">
        <PhoneLayer className="fixed right-[-9vw] top-[22svh] z-0 h-[40svh] w-[48vw] opacity-10" />
        <div className="relative z-10 flex items-center justify-between text-[10px] uppercase tracking-[.18em] text-[#171513]/65">
          <span className="techno">Só Depois</span>
          <span className="techno">FOCO, DO SEU JEITO</span>
        </div>

        <div className="relative z-10 py-14">
          <h1 id="sodepois-title-mobile" className="display text-[clamp(3.6rem,17vw,6.25rem)] font-medium leading-[.79] tracking-[-.075em]">
            <span className="block">Faça</span>
            <span className="ml-[.5em] block">agora.</span>
            <span className="block">Acesse</span>
            <span className="ml-[.3em] block italic">só depois.</span>
          </h1>
          <p className="mt-7 max-w-sm text-sm leading-relaxed text-[#171513]/70">
            Escolha uma tarefa e um tempo. Durante a sessão, os aplicativos selecionados ficam bloqueados.
          </p>
        </div>

        <div className="relative z-10">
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
            <motion.span aria-hidden="true" animate={reduceMotion ? undefined : { x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}>↗</motion.span>
          </button>
        </div>
        <div className="relative z-10 mt-10 flex items-center gap-3 text-[10px] uppercase tracking-[.18em] text-[#171513]/50">
          <span className="h-px w-10 bg-[#171513]/45" /> Role para explorar
        </div>
      </section>
    </>
  );
}
