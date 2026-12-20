"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";

type SectionId = "home" | "sistema" | "funcoes" | "apoiar";

type NavItem = {
  id: SectionId;
  label: string;
};

const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Início" },
  { id: "sistema", label: "O sistema" },
  { id: "funcoes", label: "Funcionalidades" },
  { id: "apoiar", label: "Apoiar" },
];

const sectionHref = (id: SectionId) => `#${id}`;

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>("home");
  const [onHero, setOnHero] = useState(true);
  const reducedMotion = useReducedMotion();
  const menuRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const pendingNavigationRef = useRef<SectionId | null>(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const navigateTo = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, id: SectionId) => {
      const section = document.getElementById(id);
      if (!section) return;

      event.preventDefault();
      setActiveSection(id);
      if (menuOpen) {
        // Wait until the scroll lock has been removed before moving the page.
        pendingNavigationRef.current = id;
        closeMenu();
      } else {
        section.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
      window.history.replaceState(null, "", sectionHref(id));
    },
    [closeMenu, menuOpen, reducedMotion],
  );

  // Keep the desktop navigation in sync with the section currently in view.
  useEffect(() => {
    const sections = NAV_ITEMS.map(({ id }) => document.getElementById(id)).filter(
      (section): section is HTMLElement => section !== null,
    );
    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const current = visible[0]?.target.id as SectionId | undefined;
        if (current) setActiveSection(current);
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: [0, 0.15, 0.4] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // Header colors follow the dark video hero and switch for the light sections.
  useEffect(() => {
    const hero = document.getElementById("home");
    if (!hero || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setOnHero(entry.isIntersecting),
      { threshold: 0.04 },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  // Lock the page without removing the scrollbar's width, then restore its exact state.
  useEffect(() => {
    if (!menuOpen) return;

    const body = document.body;
    const html = document.documentElement;
    const scrollY = window.scrollY;
    const scrollbarWidth = window.innerWidth - html.clientWidth;
    const previous = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPaddingRight: body.style.paddingRight,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyWidth: body.style.width,
    };

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;
    // Fixed positioning also prevents touch scrolling on mobile Safari.
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";

    const focusable = () => {
      const panel = menuRef.current;
      const links = panel
        ? Array.from(panel.querySelectorAll<HTMLElement>('a[href]:not([tabindex="-1"])'))
        : [];
      return [menuButtonRef.current, ...links].filter(
        (element): element is HTMLElement => Boolean(element),
      );
    };

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.requestAnimationFrame(() => {
      (focusable()[1] ?? menuButtonRef.current)?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const elements = focusable();
      if (!elements.length) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      html.style.overflow = previous.htmlOverflow;
      body.style.overflow = previous.bodyOverflow;
      body.style.paddingRight = previous.bodyPaddingRight;
      body.style.position = previous.bodyPosition;
      body.style.top = previous.bodyTop;
      body.style.left = previous.bodyLeft;
      body.style.right = previous.bodyRight;
      body.style.width = previous.bodyWidth;
      window.scrollTo(0, scrollY);

      const requestedSection = pendingNavigationRef.current;
      pendingNavigationRef.current = null;
      const focusTarget = previousFocusRef.current ?? menuButtonRef.current;
      window.requestAnimationFrame(() => {
        if (requestedSection) {
          document.getElementById(requestedSection)?.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
            block: "start",
          });
        }
        focusTarget?.focus();
      });
    };
  }, [menuOpen]);

  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed inset-0 z-[40] bg-black/95"
        initial={false}
        animate={{ opacity: menuOpen ? 1 : 0, pointerEvents: menuOpen ? "auto" : "none" }}
        transition={transition}
        onClick={closeMenu}
      />

      <header className={`fixed inset-x-0 top-0 z-[50] transition-colors duration-300 ${onHero ? "bg-gradient-to-b from-black/35 to-transparent text-[#F7F3E9]" : "border-b border-[#DED5C7]/70 bg-[#F7F3E9]/95 text-[#171513] shadow-sm backdrop-blur-md"}`}>
        <div className="mx-auto flex min-h-[76px] w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:min-h-[88px] lg:px-12">
          <a
            href="#home"
            onClick={(event) => navigateTo(event, "home")}
            className="relative z-[51] inline-flex items-center gap-2 text-[1.05rem] font-semibold tracking-[-0.045em] sm:text-xl"
            aria-label="Só Depois — início"
          >
            <span aria-hidden="true" className="block h-2 w-2 rounded-full bg-[#FF5A1F]" />
            <span>Só Depois</span>
          </a>

          <nav aria-label="Navegação principal" className="hidden items-center gap-8 lg:flex xl:gap-10">
            {NAV_ITEMS.map(({ id, label }) => (
              <a
                key={id}
                href={sectionHref(id)}
                onClick={(event) => navigateTo(event, id)}
                aria-current={activeSection === id ? "page" : undefined}
                className={`relative py-2 text-sm transition-colors duration-200 hover:text-[#FF5A1F] ${
                  activeSection === id ? "text-[#FF5A1F]" : onHero ? "text-white/85" : "text-[#171513]/80"
                }`}
              >
                {label}
                {activeSection === id && (
                  <motion.span
                    layoutId="sodepois-nav-indicator"
                    className="absolute -bottom-0.5 left-0 h-px w-full bg-[#FF5A1F]"
                    transition={transition}
                    aria-hidden="true"
                  />
                )}
              </a>
            ))}
          </nav>

          <button
            ref={menuButtonRef}
            type="button"
            className={`relative z-[51] flex h-11 w-11 items-center justify-center rounded-full border outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 lg:hidden ${onHero ? "border-white/35 bg-black/10 text-white hover:border-white focus-visible:ring-offset-black" : "border-[#171513]/25 bg-[#FFFCF6]/80 text-[#171513] hover:border-[#171513]/60 focus-visible:ring-offset-[#F7F3E9]"}`}
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            aria-controls="sodepois-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="sr-only">{menuOpen ? "Fechar menu" : "Abrir menu"}</span>
            <span aria-hidden="true" className="relative block h-[14px] w-[18px]">
              <motion.span
                className="absolute left-0 top-0 block h-px w-full bg-current"
                animate={menuOpen ? { y: 6.5, rotate: 45 } : { y: 0, rotate: 0 }}
                transition={transition}
              />
              <motion.span
                className="absolute left-0 top-[6.5px] block h-px w-full bg-current"
                animate={{ opacity: menuOpen ? 0 : 1, scaleX: menuOpen ? 0 : 1 }}
                transition={transition}
              />
              <motion.span
                className="absolute left-0 top-[13px] block h-px w-full bg-current"
                animate={menuOpen ? { y: -6.5, rotate: -45 } : { y: 0, rotate: 0 }}
                transition={transition}
              />
            </span>
          </button>
        </div>
      </header>

      <motion.nav
        ref={menuRef}
        id="sodepois-mobile-menu"
        aria-label="Menu principal"
        aria-hidden={!menuOpen}
        className="fixed inset-0 z-[41] flex items-center justify-center px-7 pt-16 text-white lg:hidden"
        initial={false}
        animate={{ opacity: menuOpen ? 1 : 0, pointerEvents: menuOpen ? "auto" : "none" }}
        transition={transition}
      >
        <div className="w-full max-w-md">
          <p className="mb-8 text-xs font-medium uppercase tracking-[0.24em] text-white/50">Navegue</p>
          <ul className="space-y-2">
            {NAV_ITEMS.map(({ id, label }, index) => (
              <li key={id}>
                <motion.a
                  href={sectionHref(id)}
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={(event) => navigateTo(event, id)}
                  aria-current={activeSection === id ? "page" : undefined}
                  className="group flex items-center gap-4 py-2 text-[clamp(2rem,10vw,3.25rem)] font-medium leading-tight tracking-[-0.055em] outline-none focus-visible:text-[#FF5A1F]"
                  initial={false}
                  animate={{
                    opacity: menuOpen ? 1 : 0,
                    y: menuOpen ? 0 : 16,
                    transition: reducedMotion ? { duration: 0 } : { ...transition, delay: menuOpen ? index * 0.045 : 0 },
                  }}
                >
                  <span className="w-6 text-xs tracking-normal text-white/45">0{index + 1}</span>
                  <span className="transition-colors group-hover:text-[#FF5A1F]">{label}</span>
                  <span aria-hidden="true" className="ml-auto text-lg text-[#FF5A1F] opacity-0 transition-opacity group-hover:opacity-100">↗</span>
                </motion.a>
              </li>
            ))}
          </ul>
          <p className="mt-12 text-sm text-white/55">Seu próximo passo começa aqui.</p>
        </div>
      </motion.nav>
    </>
  );
}
