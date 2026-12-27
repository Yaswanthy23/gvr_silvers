"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const INTRO_SESSION_KEY = "gvr_intro_splash_v1";
const DEFAULT_INTRO_VIDEO = "/videos/jewellery_showcase_3s.mp4";
const POSTER_IMAGE = "/images/intro/actual-bridal-set.jpg";

/**
 * Global Full-Screen Application Splash Screen (`100vw × 100dvh`, `z-[9999]`).
 *
 * Mounted at the application layout level (`src/app/(public)/layout.tsx`) so it
 * covers the entire viewport—including the navigation bar and hero—on first visit
 * with ZERO flash of the homepage behind it.
 *
 * - Plays once per browser session (sessionStorage).
 * - Respects prefers-reduced-motion.
 * - Pre-paint inline guard in layout prevents flashing for returning session visitors.
 * - Video uses safe-area `object-contain` inside a full-screen blurred burgundy/bokeh bleed
 *   so the entire bridal set stays uncropped, centered, and sharp across desktop and mobile.
 */
export function IntroSplash() {
  const [mounted, setMounted] = useState(true);
  const [fadingOut, setFadingOut] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const doneRef = useRef(false);

  const videoSrc =
    process.env.NEXT_PUBLIC_INTRO_VIDEO_URL?.trim() || DEFAULT_INTRO_VIDEO;

  const dismiss = useCallback((immediate = false) => {
    if (doneRef.current) return;
    doneRef.current = true;

    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // ignore storage restrictions
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    document.documentElement.classList.add("gvr-skip-intro");

    if (immediate) {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      setMounted(false);
      return;
    }

    setFadingOut(true);
    window.setTimeout(() => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      setMounted(false);
    }, 700);
  }, []);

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
      document.documentElement.classList.add("gvr-skip-intro");
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      setMounted(false);
      return;
    }

    // Lock scrolling on both html & body while splash is visible
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const video = videoRef.current;
    if (video) {
      video.muted = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // If browser policy blocks autoplay, smoothly reveal homepage after brief hold
          if (timerRef.current !== null) window.clearTimeout(timerRef.current);
          timerRef.current = window.setTimeout(() => dismiss(false), 1800);
        });
      }
    }

    // Safety fallback in case video stalls or takes too long
    timerRef.current = window.setTimeout(() => {
      dismiss(false);
    }, 5200);

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [dismiss]);

  if (!mounted) return null;

  return (
    <div
      id="gvr-intro-splash"
      role="dialog"
      aria-label="GVR Gold and Silver Opening Showcase"
      className={`fixed inset-0 z-[9999] w-screen h-dvh overflow-hidden bg-[#1A0407] transition-opacity duration-700 ease-in-out ${
        fadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Full-Screen Matching Deep Burgundy & Golden Bokeh Bleed (covers entire 1920×1080 / mobile viewport seamlessly) */}
      <img
        src={POSTER_IMAGE}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover scale-110 blur-[34px] brightness-[0.3] saturate-[1.18]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(68,16,22,0.22)_0%,rgba(24,5,8,0.78)_68%,rgba(12,2,4,0.95)_100%)]"
      />

      {/* Safe-Area Framed Video (~86% viewport height on desktop, keeps complete Haram, choker, pendant, both Jhumkas & bangles uncropped & sharp) */}
      <div className="absolute inset-0 flex items-center justify-center p-3 sm:p-6 lg:px-[5vw] lg:py-[7vh]">
        <video
          ref={videoRef}
          src={videoSrc}
          poster={POSTER_IMAGE}
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={() => dismiss(false)}
          onError={() => dismiss(true)}
          className="h-full w-full object-contain object-center intro-video-feather"
        />
      </div>

      {/* Subtle Soft Edge Vignette for Seamless Showroom Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_62%,rgba(14,2,4,0.52)_100%)]"
      />

      {/* Minimal Top-Left GVR Gold & Silver Logo */}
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
          <p className="mt-1 text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-[#DFC084] drop-shadow">
            Gold &amp; Silver
          </p>
        </div>
      </div>

      {/* Minimal Top-Right Skip Intro Button */}
      <button
        type="button"
        onClick={() => dismiss(true)}
        className="absolute top-5 right-5 sm:top-7 sm:right-8 z-20 rounded-full border border-[#DFC084]/60 bg-[#1A0407]/60 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FAF4EB] backdrop-blur-md hover:bg-[#C89D58] hover:text-[#240B0D] transition cursor-pointer"
      >
        Skip Intro
      </button>
    </div>
  );
}
