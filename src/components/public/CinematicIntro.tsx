"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SESSION_KEY = "gvr_intro_seen_v4";

/**
 * Full-screen (100vw × 100svh) 2.5D cinematic opening experience using ONLY
 * the ACTUAL transparent-extracted jewellery pieces from the user's provided
 * bridal Haram photograph (`public/images/intro/*.png`).
 *
 * ZERO AI-generated replacement jewellery. ZERO procedural fake 3D models.
 * Honest 2.5D depth compositing: perspective transforms, layered shadows,
 * sweeping warm spotlight, camera push-in onto the actual Haram pendant,
 * and smooth crossfade into the existing GVR Gold & Silver homepage.
 */
export function CinematicIntro() {
  const [visible, setVisible] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const haramRef = useRef<HTMLDivElement | null>(null);
  const chokerRef = useRef<HTMLDivElement | null>(null);
  const jhumkaLRef = useRef<HTMLDivElement | null>(null);
  const jhumkaRRef = useRef<HTMLDivElement | null>(null);
  const banglesRef = useRef<HTMLDivElement | null>(null);
  const pendantRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLParagraphElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  const animsRef = useRef<Animation[]>([]);
  const timerRef = useRef<number | null>(null);

  const finishIntro = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage errors
    }
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    for (const a of animsRef.current) a.cancel();
    animsRef.current = [];
    document.body.style.overflow = "";
    setVisible(false);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      seen = false;
    }
    if (reduced || seen) return;
    document.body.style.overflow = "hidden";
    setVisible(true);
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (!visible || !rootRef.current || !stageRef.current) return;

    const anims: Animation[] = [];
    const run = (
      el: HTMLElement | null,
      keyframes: Keyframe[],
      options: KeyframeAnimationOptions
    ) => {
      if (!el || typeof el.animate !== "function") return;
      const anim = el.animate(keyframes, { fill: "both", ...options });
      anims.push(anim);
    };

    // 1. Primary Hero: ACTUAL Long Gold Haram — emerges under warm spotlight with 2.5D depth
    run(
      haramRef.current,
      [
        {
          opacity: 0,
          transform: "translate3d(-50%, -44%, -140px) scale(0.84) rotateX(10deg) rotateY(-8deg)",
          filter: "brightness(0.45) drop-shadow(0 24px 36px rgba(0,0,0,0.65))",
        },
        {
          opacity: 1,
          transform: "translate3d(-50%, -50%, 20px) scale(1.0) rotateX(2deg) rotateY(0deg)",
          filter: "brightness(1.06) drop-shadow(0 26px 42px rgba(0,0,0,0.72))",
        },
      ],
      { duration: 1120, delay: 80, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
    );

    // Sweeping warm champagne-gold spotlight behind & across pieces
    run(
      spotlightRef.current,
      [
        { opacity: 0.15, transform: "translate3d(-28%, -10%, 0) scale(0.9)" },
        { opacity: 0.72, transform: "translate3d(4%, -4%, 0) scale(1.08)", offset: 0.55 },
        { opacity: 0.58, transform: "translate3d(20%, 8%, 0) scale(1.0)" },
      ],
      { duration: 2400, delay: 120, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
    );

    // Subtle metallic sheen sweeping gently over the actual Haram
    run(
      sheenRef.current,
      [
        { opacity: 0, transform: "translateX(-120%) skewX(-18deg)" },
        { opacity: 0.42, transform: "translateX(-10%) skewX(-18deg)", offset: 0.4 },
        { opacity: 0, transform: "translateX(130%) skewX(-18deg)" },
      ],
      { duration: 1150, delay: 620, easing: "cubic-bezier(0.45, 0, 0.55, 1)" }
    );

    // 2. ACTUAL Matching Gold Choker (nested above Haram)
    run(
      chokerRef.current,
      [
        {
          opacity: 0,
          transform: "translate3d(-50%, -18%, -60px) scale(0.92) rotateX(8deg)",
        },
        {
          opacity: 1,
          transform: "translate3d(-50%, 0%, 10px) scale(1) rotateX(0deg)",
        },
      ],
      { duration: 960, delay: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );

    // 3. ACTUAL Left & Right Gold Jhumkas (descend from above with subtle pendulum swing)
    run(
      jhumkaLRef.current,
      [
        { opacity: 0, transform: "translate3d(-18px, -135px, 25px) rotate(9deg)" },
        { opacity: 1, transform: "translate3d(0px, -22px, 25px) rotate(-5deg)", offset: 0.48 },
        { opacity: 1, transform: "translate3d(0px, 0px, 25px) rotate(2.4deg)", offset: 0.74 },
        { opacity: 1, transform: "translate3d(0px, 0px, 25px) rotate(-0.8deg)", offset: 0.89 },
        { opacity: 1, transform: "translate3d(0px, 0px, 25px) rotate(0deg)" },
      ],
      { duration: 1080, delay: 780, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );

    run(
      jhumkaRRef.current,
      [
        { opacity: 0, transform: "translate3d(18px, -135px, 25px) rotate(-9deg)" },
        { opacity: 1, transform: "translate3d(0px, -22px, 25px) rotate(5deg)", offset: 0.48 },
        { opacity: 1, transform: "translate3d(0px, 0px, 25px) rotate(-2.4deg)", offset: 0.74 },
        { opacity: 1, transform: "translate3d(0px, 0px, 25px) rotate(0.8deg)", offset: 0.89 },
        { opacity: 1, transform: "translate3d(0px, 0px, 25px) rotate(0deg)" },
      ],
      { duration: 1080, delay: 880, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );

    // 4. ACTUAL Stacked Carved Gold Bangles (natural weighted entry & settle)
    run(
      banglesRef.current,
      [
        { opacity: 0, transform: "translate3d(-72px, -38px, 35px) rotate(-6deg) scale(0.95)" },
        { opacity: 1, transform: "translate3d(0px, 0px, 35px) rotate(0.8deg) scale(1)", offset: 0.65 },
        { opacity: 1, transform: "translate3d(0px, -4px, 35px) rotate(-0.4deg) scale(1)", offset: 0.82 },
        { opacity: 1, transform: "translate3d(0px, 0px, 35px) rotate(0deg) scale(1)" },
      ],
      { duration: 960, delay: 1120, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );

    // 5. ACTUAL Matching Pendant Accent (lower-right foreground)
    run(
      pendantRef.current,
      [
        { opacity: 0, transform: "translate3d(42px, 18px, 40px) scale(0.88) rotate(5deg)" },
        { opacity: 1, transform: "translate3d(0px, 0px, 40px) scale(1) rotate(0deg)" },
      ],
      { duration: 820, delay: 1380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );

    // Subtle storytelling caption
    run(
      captionRef.current,
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 520, delay: 1700, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );

    // 6. Camera push-in straight toward the ACTUAL central Haram pendant & dissolve into homepage
    run(
      stageRef.current,
      [
        { transform: "perspective(1200px) scale(1) translate3d(0%, 0%, 0px)" },
        {
          transform: "perspective(1200px) scale(1.06) translate3d(0%, -1%, 0px)",
          offset: 0.68,
        },
        { transform: "perspective(1200px) scale(1.58) translate3d(0%, -14%, 0px)" },
      ],
      { duration: 3650, delay: 0, easing: "cubic-bezier(0.32, 0, 0.25, 1)" }
    );

    run(
      rootRef.current,
      [
        { opacity: 1 },
        { opacity: 0 },
      ],
      { duration: 760, delay: 2980, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
    );

    animsRef.current = anims;
    timerRef.current = window.setTimeout(finishIntro, 3780);

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      for (const a of anims) a.cancel();
    };
  }, [visible, finishIntro]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-label="GVR Gold and Silver bridal jewellery opening"
      className="fixed inset-0 z-50 w-screen h-[100svh] overflow-hidden bg-[#1D0508]"
    >
      {/* Layer 0: Blurred Actual Showroom Atmosphere from the Original Reference Photo */}
      <img
        src="/images/intro/actual-bridal-set.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover scale-110 blur-[20px] brightness-[0.26] saturate-[1.15]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(84,18,26,0.52)_0%,rgba(28,6,9,0.88)_68%,rgba(14,2,4,0.96)_100%)]"
      />

      {/* Travelling Warm Champagne-Gold Showroom Spotlight */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        style={{ opacity: 0.2 }}
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[78vw] h-[78vh] rounded-full bg-[radial-gradient(circle,rgba(255,214,128,0.28)_0%,rgba(200,157,88,0.09)_42%,transparent_72%)] blur-2xl will-change-transform"
      />

      {/* Centered 2.5D Composited Stage Using ONLY Actual Extracted Reference PNGs */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          ref={stageRef}
          style={{ transformStyle: "preserve-3d" }}
          className="relative w-[min(92vw,76svh)] aspect-square will-change-transform"
        >
          {/* ACTUAL Shorter Gold Choker (upper center, behind upper shoulders) */}
          <div
            ref={chokerRef}
            style={{ opacity: 0, left: "50.3%", top: "2.7%", width: "50.3%", height: "44.6%" }}
            className="absolute z-10 will-change-transform"
          >
            <img
              src="/images/intro/choker.png"
              alt="Actual handcrafted gold choker from reference"
              className="h-full w-full object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.68)]"
            />
          </div>

          {/* ACTUAL Primary Hero: Long South Indian Gold Haram */}
          <div
            ref={haramRef}
            style={{ opacity: 0, left: "51.3%", top: "57.4%", width: "55.0%", height: "76.8%" }}
            className="absolute z-20 will-change-transform overflow-hidden"
          >
            <img
              src="/images/intro/haram.png"
              alt="Actual traditional South Indian long gold Haram from reference"
              className="h-full w-full object-contain"
            />
            <div
              ref={sheenRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#FFF0C2]/45 to-transparent mix-blend-screen"
            />
          </div>

          {/* ACTUAL Left Jhumka Earring (swings gently from upper-left) */}
          <div
            ref={jhumkaLRef}
            style={{
              opacity: 0,
              left: "1.9%",
              top: "42.8%",
              width: "21.2%",
              height: "27.3%",
              transformOrigin: "50% 8%",
            }}
            className="absolute z-30 will-change-transform"
          >
            <img
              src="/images/intro/jhumka-left.png"
              alt="Actual matching gold Jhumka earring from reference"
              className="h-full w-full object-contain drop-shadow-[0_16px_22px_rgba(0,0,0,0.72)]"
            />
          </div>

          {/* ACTUAL Right Jhumka Earring (swings gently from upper-right) */}
          <div
            ref={jhumkaRRef}
            style={{
              opacity: 0,
              left: "80.7%",
              top: "44.3%",
              width: "19.0%",
              height: "26.9%",
              transformOrigin: "50% 8%",
            }}
            className="absolute z-30 will-change-transform"
          >
            <img
              src="/images/intro/jhumka-right.png"
              alt="Actual matching gold Jhumka earring from reference"
              className="h-full w-full object-contain drop-shadow-[0_16px_22px_rgba(0,0,0,0.72)]"
            />
          </div>

          {/* ACTUAL Stacked Carved Gold Bangles (lower-left) */}
          <div
            ref={banglesRef}
            style={{ opacity: 0, left: "0.8%", top: "73.1%", width: "32.1%", height: "24.2%" }}
            className="absolute z-40 will-change-transform"
          >
            <img
              src="/images/intro/bangles.png"
              alt="Actual traditional gold bangles from reference"
              className="h-full w-full object-contain drop-shadow-[0_16px_26px_rgba(0,0,0,0.78)]"
            />
          </div>

          {/* ACTUAL Lower-Right Matching Pendant Accent */}
          <div
            ref={pendantRef}
            style={{ opacity: 0, left: "66.8%", top: "81.0%", width: "17.4%", height: "17.7%" }}
            className="absolute z-40 will-change-transform"
          >
            <img
              src="/images/intro/pendant-accent.png"
              alt="Actual matching gold ruby-pearl pendant from reference"
              className="h-full w-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.75)]"
            />
          </div>
        </div>
      </div>

      {/* Minimal Official Brand Mark */}
      <div className="pointer-events-none absolute top-5 left-5 sm:top-7 sm:left-8 z-50 flex items-center gap-3">
        <img
          src="/images/gvr-logo.jpg"
          alt="GVR Gold & Silver"
          className="h-10 w-10 rounded-sm border border-[#DFC084]/70 object-cover shadow-lg"
        />
        <div className="leading-none">
          <p className="font-display text-sm sm:text-base font-semibold uppercase tracking-[0.22em] text-[#FAF4EB]">
            GVR
          </p>
          <p className="mt-1 text-[9px] uppercase tracking-[0.28em] text-[#DFC084]">
            Gold &amp; Silver
          </p>
        </div>
      </div>

      {/* Skip Intro Button */}
      <button
        type="button"
        onClick={finishIntro}
        className="absolute top-5 right-5 sm:top-7 sm:right-8 z-50 rounded-full border border-[#DFC084]/55 bg-[#1C0508]/70 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FAF4EB] backdrop-blur-md hover:bg-[#C89D58] hover:text-[#240B0D] transition cursor-pointer"
      >
        Skip Intro
      </button>

      {/* Subtle Storytelling Caption */}
      <p
        ref={captionRef}
        style={{ opacity: 0 }}
        className="pointer-events-none absolute bottom-6 sm:bottom-8 inset-x-0 z-50 px-6 text-center font-display text-base sm:text-xl italic tracking-[0.04em] text-[#DFC084] drop-shadow-md"
      >
        &ldquo;Every beautiful ornament begins with the hands of a master craftsman.&rdquo;
      </p>
    </div>
  );
}
