"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const INTRO_SESSION_KEY = "gvr_intro_splash_v1";
const TRANSITION_DURATION_MS = 750;
const LOADER_DURATION_SECONDS = 3;
const SWIPE_UP_THRESHOLD_PX = 36;

export type IntroState =
  | "INTRO_PLAYING"
  | "INTRO_COMPLETE"
  | "ENTERING_HOME"
  | "HIDDEN";

interface JewelleryPieceConfig {
  name: "haram" | "choker" | "earl" | "earr" | "bang" | "tikka";
  x: number;
  y: number;
  delay: number;
  src: string;
}

interface JewelleryPieceRuntime extends JewelleryPieceConfig {
  img: HTMLImageElement;
  spin: number;
  v: number;
  h: number;
  hv: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  l: number;
}

/** Exact piece coordinates, staggered delays, and extracted WebP assets from jewellery_loader.html */
const PIECES: JewelleryPieceConfig[] = [
  { name: "haram", x: 192, y: 122, delay: 0, src: "/images/loader/haram.webp" },
  { name: "choker", x: 206, y: 27, delay: 0.3, src: "/images/loader/choker.webp" },
  { name: "earl", x: 25, y: 323, delay: 0.6, src: "/images/loader/earl.webp" },
  { name: "earr", x: 604, y: 336, delay: 0.75, src: "/images/loader/earr.webp" },
  { name: "bang", x: 8, y: 555, delay: 0.9, src: "/images/loader/bang.webp" },
  { name: "tikka", x: 501, y: 608, delay: 1.1, src: "/images/loader/tikka.webp" },
];

declare global {
  interface Window {
    setProgress?: (value: number) => void;
  }
}

/**
 * Global Full-Screen Jewellery Opening Experience (`100vw × 100dvh`, `z-[9999]`).
 *
 * Lifecycle states:
 * - INTRO_PLAYING:  Full-screen Canvas animation runs (~3s). Homepage hidden, scrolling disabled.
 *                   Scrolling during playback does NOT interrupt the animation.
 * - INTRO_COMPLETE: Final jewellery composition stays visible and interactive on screen.
 *                   Homepage remains hidden. Displays "SCROLL TO EXPLORE" with gentle arrow.
 *                   Waits indefinitely for mouse-wheel down (desktop) or swipe up (mobile).
 * - ENTERING_HOME:  Smooth 750ms fade-out reveals the homepage underneath and restores scrolling.
 * - HIDDEN:         Unmounted cleanly once skipped, reduced-motion, or transition completes.
 */
export function IntroSplash() {
  const [introState, setIntroState] = useState<IntroState>("INTRO_PLAYING");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<IntroState>("INTRO_PLAYING");
  const transitionStartedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    stateRef.current = introState;
  }, [introState]);

  const markSessionSeen = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // ignore storage restrictions
    }
  }, []);

  const unlockScroll = useCallback(() => {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }, []);

  const lockScroll = useCallback(() => {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  }, []);

  /** Immediately reveal homepage (used for Skip Intro, returning session, reduced motion, or failure). */
  const revealImmediately = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    transitionStartedRef.current = true;
    markSessionSeen();
    document.documentElement.classList.remove("gvr-intro-active");
    document.documentElement.classList.add("gvr-skip-intro");
    unlockScroll();
    setIntroState("HIDDEN");
  }, [markSessionSeen, unlockScroll]);

  /** Smooth 750ms transition into the homepage (triggered ONLY by scroll/swipe after INTRO_COMPLETE). */
  const enterHome = useCallback(() => {
    if (transitionStartedRef.current) return;
    if (stateRef.current !== "INTRO_COMPLETE") return;

    transitionStartedRef.current = true;
    stateRef.current = "ENTERING_HOME";
    markSessionSeen();

    // Reveal the homepage underneath while the loader fades out on top
    document.documentElement.classList.remove("gvr-intro-active");
    setIntroState("ENTERING_HOME");

    exitTimerRef.current = window.setTimeout(() => {
      document.documentElement.classList.add("gvr-skip-intro");
      unlockScroll();
      try {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      } catch {
        window.scrollTo(0, 0);
      }
      setIntroState("HIDDEN");
      exitTimerRef.current = null;
    }, TRANSITION_DURATION_MS);
  }, [markSessionSeen, unlockScroll]);

  // Initial session / reduced-motion check + `loader-complete` event listener
  useEffect(() => {
    if (typeof window === "undefined") return;

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_SESSION_KEY) === "1";
    } catch {
      seen = false;
    }

    if (reduced || seen) {
      revealImmediately();
      return;
    }

    document.documentElement.classList.add("gvr-intro-active");
    lockScroll();

    const handleLoaderComplete = () => {
      if (transitionStartedRef.current) return;
      if (stateRef.current === "INTRO_PLAYING") {
        setIntroState("INTRO_COMPLETE");
      }
    };

    window.addEventListener("loader-complete", handleLoaderComplete);

    return () => {
      window.removeEventListener("loader-complete", handleLoaderComplete);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };
  }, [lockScroll, revealImmediately]);

  const isHidden = introState === "HIDDEN";

  // Preserve exact Canvas 2D choreography, images, parallax, sparks, and tap-to-spin physics
  useEffect(() => {
    if (isHidden) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      revealImmediately();
      return;
    }

    let rafId = 0;
    let cancelled = false;
    let failedCount = 0;

    let W = 0;
    let H = 0;
    let S = 1;
    let ox = 0;
    let oy = 0;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    let sparks: Spark[] = [];
    let progress = 0;
    let auto = true;
    let done = false;
    let t0: number | null = null;
    let last: number | null = null;

    const runtimes: JewelleryPieceRuntime[] = PIECES.map((cfg) => {
      const img = new Image();
      img.decoding = "async";
      img.onerror = () => {
        failedCount += 1;
        if (!cancelled && failedCount === PIECES.length) {
          revealImmediately();
        }
      };
      img.src = cfg.src;
      return { ...cfg, img, spin: 0, v: 0, h: 0, hv: 0 };
    });

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Slight bottom breathing room so bangles & tikka stay clear of "SCROLL TO EXPLORE"
      S = Math.min(W / 760, (H - 110) / 760);
      ox = (W - 736 * S) / 2;
      oy = (H - 96 - 736 * S) / 2;
    };

    const burst = (x: number, y: number, n: number) => {
      for (let k = 0; k < n; k += 1) {
        const angle = Math.random() * 6.28;
        const speed = 30 + Math.random() * 120;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          l: 1,
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (W <= 0 || H <= 0) return;
      tx = e.clientX / W - 0.5;
      ty = e.clientY / H - 0.5;
      if (Math.random() < 0.35) {
        burst(e.clientX, e.clientY, 1);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const x = (e.clientX - ox) / S;
      const y = (e.clientY - oy) / S;
      burst(e.clientX, e.clientY, 24);
      const hit = [...runtimes]
        .reverse()
        .find(
          (p) =>
            p.img.width > 0 &&
            x > p.x &&
            x < p.x + p.img.width &&
            y > p.y &&
            y < p.y + p.img.height
        );
      if (hit) {
        if (hit.name === "bang") {
          hit.hv = 650;
        } else {
          hit.v += 9;
        }
      }
    };

    const setProgress = (value: number) => {
      auto = false;
      progress = Math.max(0, Math.min(100, value));
    };
    window.setProgress = setProgress;

    const frame = (now: number) => {
      if (cancelled) return;

      try {
        if (t0 === null) t0 = now;
        const t = (now - t0) / 1000;
        const dt = Math.min(0.033, (now - (last ?? now)) / 1000);
        last = now;

        if (auto && !done) {
          progress = Math.min(100, (t / LOADER_DURATION_SECONDS) * 100);
        }

        if (fillRef.current) {
          fillRef.current.style.width = `${progress}%`;
        }

        if (progress >= 100 && !done) {
          done = true;
          // Dispatch existing loader-complete event; DO NOT auto-dismiss
          window.dispatchEvent(new Event("loader-complete"));
        }

        ctx.clearRect(0, 0, W, H);
        px += (tx - px) * 0.08;
        py += (ty - py) * 0.08;

        runtimes.forEach((p, k) => {
          if (!p.img.width) return;

          const u = Math.max(0, Math.min(1, (t - p.delay) / 1.3));
          const e = 1 - (1 - u) ** 3;
          if (!u) return;

          p.v *= Math.exp(-1.8 * dt);
          p.spin += p.v * dt;
          if (p.v < 2) {
            p.spin += (Math.round(p.spin / 6.2832) * 6.2832 - p.spin) * Math.min(1, 4 * dt);
          }

          if (p.h > 0 || p.hv > 0) {
            p.hv -= 1800 * dt;
            p.h += p.hv * dt;
            if (p.h < 0) {
              p.h = 0;
              p.hv = Math.abs(p.hv) > 120 ? -p.hv * 0.5 : 0;
            }
          }

          const w = p.img.width;
          let y = p.y - (1 - e) * 800;
          const x = p.x;
          let a = p.spin + (1 - e) * 6.2832 + px * 0.5;
          let r = 0;

          if (p.name === "bang") {
            a = 0;
            y = p.y - p.h;
            if (u < 1) {
              const q =
                u < 0.55
                  ? 1 - (u / 0.55) ** 2
                  : Math.abs(Math.sin(((u - 0.55) / 0.45) * 9.42)) * (1 - u) * 0.5;
              y -= q * 700;
              r = q * 0.2;
            }
          }

          if (p.name.startsWith("ear")) {
            r = Math.sin(t * 2.2 + k) * 0.05;
          }

          const depth = ((k % 3) + 1) * 7;
          ctx.save();
          ctx.translate(ox + (x + w / 2 + px * depth) * S, oy + (y + py * depth) * S);
          ctx.rotate(r);
          const cs = Math.cos(a);
          ctx.scale(S * (Math.abs(cs) < 0.08 ? 0.08 : cs), S);
          ctx.shadowColor = "#0009";
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 10;
          ctx.drawImage(p.img, -w / 2, 0);
          ctx.restore();
        });

        ctx.fillStyle = "#ffe9ad";
        sparks = sparks.filter((s) => {
          s.l -= dt * 1.6;
          return s.l > 0;
        });
        for (const s of sparks) {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          const z = 5 * s.l;
          ctx.fillRect(s.x - z, s.y - 0.5, 2 * z, 1);
          ctx.fillRect(s.x - 0.5, s.y - z, 1, 2 * z);
        }

        rafId = window.requestAnimationFrame(frame);
      } catch {
        revealImmediately();
      }
    };

    window.addEventListener("resize", resize);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    resize();
    rafId = window.requestAnimationFrame(frame);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      if (window.setProgress === setProgress) {
        delete window.setProgress;
      }
    };
    // Run canvas loop once while overlay is mounted; stops automatically on unmount (HIDDEN).
  }, [isHidden, revealImmediately]);

  // Scroll-to-enter listeners (active across splash; ONLY transitions when state === INTRO_COMPLETE)
  useEffect(() => {
    if (isHidden) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (stateRef.current === "INTRO_COMPLETE" && e.deltaY > 0) {
        enterHome();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      if (
        stateRef.current === "INTRO_COMPLETE" &&
        touchStartYRef.current !== null &&
        e.touches.length > 0
      ) {
        const deltaY = touchStartYRef.current - e.touches[0].clientY;
        if (deltaY >= SWIPE_UP_THRESHOLD_PX) {
          touchStartYRef.current = null;
          enterHome();
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (
        stateRef.current === "INTRO_COMPLETE" &&
        touchStartYRef.current !== null &&
        e.changedTouches.length > 0
      ) {
        const deltaY = touchStartYRef.current - e.changedTouches[0].clientY;
        if (deltaY >= SWIPE_UP_THRESHOLD_PX) {
          enterHome();
        }
      }
      touchStartYRef.current = null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        stateRef.current === "INTRO_COMPLETE" &&
        (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ")
      ) {
        e.preventDefault();
        enterHome();
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isHidden, enterHome]);

  if (isHidden) return null;

  const isComplete = introState === "INTRO_COMPLETE";
  const isEntering = introState === "ENTERING_HOME";

  return (
    <div
      id="gvr-intro-splash"
      role="dialog"
      aria-label="GVR Gold and Silver Opening Showcase"
      data-intro-state={introState}
      style={{
        background: "radial-gradient(circle at 50% 42%, #4a1522, #17050a 75%)",
        fontFamily: "Georgia, serif",
      }}
      className={`fixed inset-0 z-[9999] w-screen h-dvh overflow-hidden text-[#f3d68a] transition-all duration-[750ms] ease-out ${
        isEntering
          ? "opacity-0 scale-[1.03] pointer-events-none"
          : "opacity-100 scale-100"
      }`}
    >
      {/* Interactive Jewellery Canvas (exact choreography & pieces from jewellery_loader.html) */}
      <canvas
        ref={canvasRef}
        aria-label="Jewellery loading animation. Tap a piece to spin it."
        className="block h-full w-full touch-none cursor-pointer"
      />

      {/* Top-Left GVR Gold & Silver Logo */}
      <div className="pointer-events-none absolute top-5 left-5 sm:top-7 sm:left-8 z-10 flex items-center gap-3">
        <img
          src="/images/gvr-logo.jpg"
          alt="GVR Gold & Silver"
          className="h-11 w-11 sm:h-12 sm:w-12 rounded-sm border border-[#DFC084]/75 object-cover shadow-lg"
        />
        <div className="leading-none">
          <p className="font-display text-base sm:text-lg font-semibold uppercase tracking-[0.2em] text-[#FAF4EB] drop-shadow">
            GVR
          </p>
          <p className="mt-1 text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-[#f3d68a] drop-shadow">
            Gold &amp; Silver
          </p>
        </div>
      </div>

      {/* Top-Right Skip Intro Button */}
      <button
        type="button"
        onClick={revealImmediately}
        className="absolute top-5 right-5 sm:top-7 sm:right-8 z-20 rounded-full border border-[#f3d68a]/55 bg-[#17050a]/60 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#f3d68a] backdrop-blur-md hover:bg-[#f3c75f] hover:text-[#17050a] transition cursor-pointer"
      >
        Skip Intro
      </button>

      {/* Bottom UI: Progress Bar while playing -> "SCROLL TO EXPLORE" cue after completion */}
      <div
        style={{ bottom: "calc(22px + env(safe-area-inset-bottom))" }}
        className="pointer-events-none fixed left-0 right-0 z-10 flex flex-col items-center text-center"
      >
        {introState === "INTRO_PLAYING" ? (
          <>
            <div
              className="mx-auto mb-2.5 h-[3px] overflow-hidden bg-[#ffffff22]"
              style={{ width: "min(240px, 60%)" }}
            >
              <div
                ref={fillRef}
                className="h-full bg-[#f3c75f]"
                style={{ width: "0%" }}
              />
            </div>
            <div
              role="status"
              className="text-xs tracking-[0.24em] uppercase text-[#f3d68a]"
            >
              Loading
            </div>
          </>
        ) : (
          <div
            role="status"
            aria-live="polite"
            className={`flex flex-col items-center gap-2 transition-opacity duration-500 ${
              isComplete ? "animate-gvr-fade-in-up" : "opacity-0"
            }`}
          >
            <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.34em] text-[#f3d68a] drop-shadow">
              Scroll to Explore
            </p>
            <span
              aria-hidden="true"
              className="animate-gvr-scroll-cue inline-flex h-6 w-6 items-center justify-center text-[#f3c75f]"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14" />
                <path d="m19 12-7 7-7-7" />
              </svg>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
