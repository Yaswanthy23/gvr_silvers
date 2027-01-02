"use client";

import { useEffect, useRef, useState } from "react";

export const INTRO_SESSION_KEY = "gvr_intro_splash_v6";
const STEP_ONE_MS = 1480; // Highlight "Shaped"
const STEP_TWO_MS = 1920; // Highlight "Stone set"
const STEP_THREE_MS = 2360; // Highlight "Polished"
const SEQUENCE_END_MS = 2780; // Natural animation completion
const FADE_OUT_MS = 550;

const PROCESS_STEPS = [
  { key: "shaped", label: "Shaped" },
  { key: "stone-set", label: "Stone set" },
  { key: "polished", label: "Polished" },
] as const;

function StepIcon({ stepKey }: { stepKey: (typeof PROCESS_STEPS)[number]["key"] }) {
  if (stepKey === "shaped") {
    return (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 19l9-9" />
        <path d="M12.5 5.5l6 6" strokeWidth="3.2" />
        <path d="M14.5 3.5l6 6" strokeWidth="1.2" />
      </svg>
    );
  }

  if (stepKey === "stone-set") {
    return (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 3h12l4 6-10 12L2 9l4-6z" />
        <path d="M2 9h20" />
        <path d="M10 3l-2 6 4 12 4-12-2-6" />
      </svg>
    );
  }

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="14" r="6" fill="none" />
      <path d="M9.2 8.2L11 6l1.8 2.2" />
      <path d="M18.5 3.5v4" />
      <path d="M16.5 5.5h4" />
    </svg>
  );
}

/**
 * GVR Gold & Silver Brand-Introduction Preloader.
 *
 * - Carries explicit SVG presentation attributes (`fill="none"`, `stroke`, `strokeWidth`)
 *   and safe inline container styles so it can NEVER flash a black circle or oversized SVG
 *   even if stylesheets load late.
 * - Automatically closes ONCE both `animationCompleted && applicationReady` are true.
 * - No mouse, click, double-click, touch, or keyboard interaction is ever required.
 * - Plays once per browser session and respects prefers-reduced-motion.
 */
export function IntroSplash() {
  const [mounted, setMounted] = useState(true);
  const [fadingOut, setFadingOut] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [animationCompleted, setAnimationCompleted] = useState(false);
  const [applicationReady, setApplicationReady] = useState(false);
  const [logoReady, setLogoReady] = useState(false);
  const [artReady, setArtReady] = useState(false);

  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const artImgRef = useRef<HTMLImageElement | null>(null);
  const doneRef = useRef(false);

  // Ensure cached images mark ready immediately on hydration
  useEffect(() => {
    if (logoImgRef.current?.complete) setLogoReady(true);
    if (artImgRef.current?.complete) setArtReady(true);
  }, []);

  // Session / reduced-motion guard, animation timeline & page readiness
  useEffect(() => {
    if (typeof window === "undefined") return;

    const finishImmediate = () => {
      try {
        sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      } catch {
        // ignore storage errors
      }
      document.documentElement.classList.remove("gvr-intro-active");
      document.documentElement.classList.add("gvr-skip-intro");
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      doneRef.current = true;
      setMounted(false);
    };

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_SESSION_KEY) === "1";
    } catch {
      seen = false;
    }

    if (reduced || seen) {
      finishImmediate();
      return;
    }

    document.documentElement.classList.add("gvr-intro-active");
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    let cancelled = false;
    const timers: number[] = [];
    let onLoadHandler: (() => void) | null = null;

    if (document.readyState === "complete") {
      setApplicationReady(true);
    } else {
      onLoadHandler = () => {
        if (!cancelled) setApplicationReady(true);
      };
      window.addEventListener("load", onLoadHandler, { once: true });
    }

    // Sequential craftsmanship step highlights
    timers.push(window.setTimeout(() => !cancelled && setActiveStep(0), STEP_ONE_MS));
    timers.push(window.setTimeout(() => !cancelled && setActiveStep(1), STEP_TWO_MS));
    timers.push(window.setTimeout(() => !cancelled && setActiveStep(2), STEP_THREE_MS));
    timers.push(
      window.setTimeout(() => !cancelled && setAnimationCompleted(true), SEQUENCE_END_MS)
    );

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      if (onLoadHandler) window.removeEventListener("load", onLoadHandler);
      if (!doneRef.current) {
        document.documentElement.classList.remove("gvr-intro-active");
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
      }
    };
  }, []);

  // Automatically close ONCE both animationCompleted && applicationReady are true
  useEffect(() => {
    const shouldClose = animationCompleted && applicationReady;
    if (!shouldClose || doneRef.current) return;

    doneRef.current = true;

    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // ignore storage errors
    }

    document.documentElement.classList.remove("gvr-intro-active");
    setFadingOut(true);
    window.dispatchEvent(new Event("loader-complete"));

    const fadeTimer = window.setTimeout(() => {
      document.documentElement.classList.add("gvr-skip-intro");
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      setMounted(false);
    }, FADE_OUT_MS);

    return () => {
      window.clearTimeout(fadeTimer);
    };
  }, [animationCompleted, applicationReady]);

  if (!mounted) return null;

  const waitingForLoad = animationCompleted && !applicationReady;

  return (
    <div
      id="gvr-intro-splash"
      role="status"
      aria-live="polite"
      aria-label="Loading GVR Gold and Silver"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        backgroundColor: "#FFF8EF",
      }}
      className={`gvr-loader${fadingOut ? " gvr-loader-out" : ""}`}
    >
      {/* Stage 1: Official GVR Logo inside drawn golden circular outline + apex sparkle */}
      <div
        className="gvr-loader-logo-wrap"
        style={{
          position: "relative",
          width: "clamp(148px, 42vw, 196px)",
          aspectRatio: "1 / 1",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
        }}
      >
        <svg
          className="gvr-loader-logo-ring"
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            transform: "rotate(-90deg)",
          }}
        >
          <circle
            cx="50"
            cy="50"
            r="49"
            pathLength={100}
            fill="none"
            stroke="#C8963A"
            strokeWidth={0.75}
            strokeLinecap="round"
            strokeDasharray={100}
          />
        </svg>

        <span className="gvr-loader-apex-star" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 1C12.6 8 16 11.4 23 12C16 12.6 12.6 16 12 23C11.4 16 8 12.6 1 12C8 11.4 11.4 8 12 1Z"
              fill="#D49B34"
            />
          </svg>
        </span>

        <div
          className="gvr-loader-logo"
          style={{
            position: "relative",
            width: "78%",
            mixBlendMode: "multiply",
            opacity: logoReady ? undefined : 0,
          }}
        >
          <img
            ref={logoImgRef}
            src="/images/gvr-logo.jpg"
            alt="GVR Gold and Silver"
            onLoad={() => setLogoReady(true)}
            onError={() => setLogoReady(true)}
            style={{
              display: "block",
              width: "100%",
              height: "auto",
              objectFit: "contain",
            }}
          />
        </div>
      </div>

      {/* Stage 2: Brand Introduction */}
      <div className="gvr-loader-heading-row">
        <span className="gvr-loader-line" aria-hidden="true" />
        <p className="gvr-loader-tagline font-display">
          Specialists in
          <br />
          handmade jewellery
        </p>
        <span className="gvr-loader-line is-right" aria-hidden="true" />
      </div>

      {/* Stage 3: Custom Fine-Line Artisan Hands Crafting Illustration */}
      <div
        className="gvr-loader-art-wrap"
        style={{
          position: "relative",
          width: "min(86vw, 360px)",
          maxHeight: "24svh",
          aspectRatio: "16 / 9",
          display: "grid",
          placeItems: "center",
        }}
      >
        <svg
          className="gvr-loader-art-arcs"
          viewBox="0 0 320 180"
          fill="none"
          aria-hidden="true"
        >
          <path
            pathLength={100}
            fill="none"
            stroke="#CFA14C"
            strokeWidth={1.1}
            strokeLinecap="round"
            strokeDasharray={100}
            d="M22,126 C18,62 66,18 148,14"
          />
          <path
            pathLength={100}
            fill="none"
            stroke="#CFA14C"
            strokeWidth={1.1}
            strokeLinecap="round"
            strokeDasharray={100}
            d="M188,168 C252,162 296,120 302,68"
          />
        </svg>

        <div
          className="gvr-loader-art-frame"
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            overflow: "hidden",
            mixBlendMode: "multiply",
            opacity: artReady ? undefined : 0,
          }}
        >
          <img
            ref={artImgRef}
            src="/images/preloader-atelier-hands.jpg"
            alt="Artisan hands delicately crafting a traditional gold necklace with a ruby pendant"
            loading="eager"
            decoding="sync"
            onLoad={() => setArtReady(true)}
            onError={() => setArtReady(true)}
            className="gvr-loader-art-img"
            style={{
              display: "block",
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
          <div className="gvr-loader-art-sheen" aria-hidden="true" />
          <span className="gvr-loader-art-glint" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 1C12.7 8 16 11.3 23 12C16 12.7 12.7 16 12 23C11.3 16 8 12.7 1 12C8 11.3 11.3 8 12 1Z"
                fill="#FFE5A0"
              />
            </svg>
          </span>
        </div>
      </div>

      {/* Stage 4: Exact Brand Quotation */}
      <blockquote className="gvr-loader-quote font-display">
        &ldquo;Crafted with passion.
        <br />
        Created to be cherished.&rdquo;
      </blockquote>

      {/* Stage 5: Craftsmanship Process Steps */}
      <div className="gvr-loader-steps" aria-label="Craftsmanship process">
        {PROCESS_STEPS.map((step, idx) => {
          const isActive = activeStep === idx;
          const isDone = activeStep > idx;
          return (
            <div key={step.key} className="contents">
              <div
                className={`gvr-loader-step${isActive ? " is-active" : ""}${
                  isDone ? " is-done" : ""
                }`}
              >
                <div className="gvr-loader-step-circle">
                  <StepIcon stepKey={step.key} />
                </div>
                <span className="gvr-loader-step-label font-sans">{step.label}</span>
              </div>

              {idx < PROCESS_STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`gvr-loader-connector${activeStep > idx ? " is-filled" : ""}`}
                >
                  <span />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Subtle Progress Dots */}
      <div className="gvr-loader-dots" aria-hidden="true">
        {PROCESS_STEPS.map((step, idx) => {
          const isActive = activeStep === idx;
          const isDone = activeStep > idx;
          return (
            <span
              key={step.key}
              className={`gvr-loader-dot${isActive ? " is-active" : ""}${
                isDone ? " is-done" : ""
              }${waitingForLoad && isActive ? " is-waiting" : ""}`}
            />
          );
        })}
      </div>

      {/* Whisper-Soft Bottom Champagne Silk Wave */}
      <svg
        className="gvr-loader-wave"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          width: "100%",
          height: "clamp(56px, 12vh, 118px)",
          pointerEvents: "none",
        }}
      >
        <defs>
          <linearGradient id="gvrSilkWave" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F5E7D2" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#EFE0C6" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#F7ECD8" stopOpacity="0.88" />
          </linearGradient>
        </defs>
        <path
          d="M0,74 C280,152 620,24 960,96 C1180,142 1340,104 1440,68 L1440,160 L0,160 Z"
          fill="url(#gvrSilkWave)"
        />
        <path
          d="M0,98 C360,34 780,156 1440,42"
          fill="none"
          stroke="#D3A246"
          strokeOpacity="0.55"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
