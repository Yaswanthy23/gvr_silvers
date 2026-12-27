"use client";

import { RotateCcw, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

type MetalPreset = "gold" | "silver" | "rose";

const PRESETS: Record<
  MetalPreset,
  {
    label: string;
    swatch: string;
    metalColor: number;
    metalAccent: number;
    metalRoughness: number;
    gemColor: number;
    gemEmissive: number;
    gemAttenuation: number;
    haloColor: number;
    particleColor: number;
    glowCss: string;
    bgFrom: string;
    bgTo: string;
    tag: string;
  }
> = {
  gold: {
    label: "22K Gold",
    swatch: "from-[#F2D591] via-[#C89D58] to-[#8C6226]",
    metalColor: 0xe6b85c,
    metalAccent: 0xf8dc94,
    metalRoughness: 0.16,
    gemColor: 0xa10f28,
    gemEmissive: 0x3b030c,
    gemAttenuation: 0xc21836,
    haloColor: 0xffe4a0,
    particleColor: 0xf5d489,
    glowCss: "rgba(218, 173, 86, 0.34)",
    bgFrom: "#421017",
    bgTo: "#1E060A",
    tag: "22K Antique Gold • Ruby Centerpiece",
  },
  silver: {
    label: "92.5 Silver",
    swatch: "from-[#F8FAFC] via-[#CBD5E1] to-[#64748B]",
    metalColor: 0xe5eaf0,
    metalAccent: 0xffffff,
    metalRoughness: 0.13,
    gemColor: 0x1e40af,
    gemEmissive: 0x0a1747,
    gemAttenuation: 0x2563eb,
    haloColor: 0xdbeafe,
    particleColor: 0xe2e8f0,
    glowCss: "rgba(191, 219, 254, 0.28)",
    bgFrom: "#1E222E",
    bgTo: "#0D0F16",
    tag: "92.5 Sterling Silver • Sapphire Brilliance",
  },
  rose: {
    label: "Bridal Rose",
    swatch: "from-[#F7CBBF] via-[#D48D7A] to-[#8C4D3E]",
    metalColor: 0xe2a08e,
    metalAccent: 0xf8cfc2,
    metalRoughness: 0.15,
    gemColor: 0x0d7a52,
    gemEmissive: 0x042b1c,
    gemAttenuation: 0x10b981,
    haloColor: 0xfde2d9,
    particleColor: 0xf7cbb9,
    glowCss: "rgba(226, 160, 142, 0.3)",
    bgFrom: "#3D181B",
    bgTo: "#1A080A",
    tag: "Rose Gold Finish • Emerald Solitaire",
  },
};

function createSoftParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.3, "rgba(255, 240, 200, 0.7)");
    grad.addColorStop(1, "rgba(255, 240, 200, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function Hero3DShowcase() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<MetalPreset>("gold");
  const [webglReady, setWebglReady] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  // Refs shared with animation loop so preset switches morph smoothly without rebuilding WebGL
  const materialsRef = useRef<{
    primaryMetal: THREE.MeshPhysicalMaterial;
    accentMetal: THREE.MeshPhysicalMaterial;
    centerGem: THREE.MeshPhysicalMaterial;
    warmLight: THREE.PointLight;
    rimLight: THREE.PointLight;
    particlesMat: THREE.PointsMaterial;
    resetView: () => void;
  } | null>(null);

  // Live fallback 3D CSS tilt state (used when WebGL is unavailable)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    const mat = materialsRef.current;
    if (!mat) return;
    const p = PRESETS[preset];
    mat.primaryMetal.color.setHex(p.metalColor);
    mat.primaryMetal.roughness = p.metalRoughness;
    mat.accentMetal.color.setHex(p.metalAccent);
    mat.centerGem.color.setHex(p.gemColor);
    mat.centerGem.emissive.setHex(p.gemEmissive);
    mat.centerGem.attenuationColor.setHex(p.gemAttenuation);
    mat.warmLight.color.setHex(p.haloColor);
    mat.rimLight.color.setHex(p.metalAccent);
    mat.particlesMat.color.setHex(p.particleColor);
  }, [preset]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Verify WebGL support gracefully
    let renderer: THREE.WebGLRenderer;
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2") ||
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");
      if (!gl) {
        setWebglReady(false);
        return;
      }
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural photorealistic studio environment map (zero network HDR required)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 0.12, 6.2);

    // Studio Lighting Rig
    const ambient = new THREE.AmbientLight(0xfff1dc, 0.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff4dd, 2.2);
    keyLight.position.set(4.5, 5.5, 5.0);
    scene.add(keyLight);

    const warmLight = new THREE.PointLight(PRESETS.gold.haloColor, 18, 16, 1.5);
    warmLight.position.set(-3.2, 2.2, 3.8);
    scene.add(warmLight);

    const rimLight = new THREE.PointLight(PRESETS.gold.metalAccent, 14, 15, 1.5);
    rimLight.position.set(3.2, -2.5, -2.4);
    scene.add(rimLight);

    // Materials (Physically-Based Rendering)
    const primaryMetal = new THREE.MeshPhysicalMaterial({
      color: PRESETS.gold.metalColor,
      metalness: 1.0,
      roughness: PRESETS.gold.metalRoughness,
      clearcoat: 0.75,
      clearcoatRoughness: 0.12,
      reflectivity: 1.0,
      envMapIntensity: 1.5,
    });

    const accentMetal = new THREE.MeshPhysicalMaterial({
      color: PRESETS.gold.metalAccent,
      metalness: 1.0,
      roughness: 0.09,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.75,
    });

    const diamondMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.05,
      roughness: 0.02,
      transmission: 0.88,
      thickness: 0.6,
      ior: 2.417,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      specularIntensity: 1.0,
      envMapIntensity: 2.4,
    });

    const centerGem = new THREE.MeshPhysicalMaterial({
      color: PRESETS.gold.gemColor,
      emissive: PRESETS.gold.gemEmissive,
      emissiveIntensity: 0.45,
      metalness: 0.08,
      roughness: 0.05,
      transmission: 0.58,
      thickness: 1.1,
      ior: 1.77,
      attenuationColor: new THREE.Color(PRESETS.gold.gemAttenuation),
      attenuationDistance: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 2.1,
    });

    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff8ef,
      metalness: 0.08,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      iridescence: 0.75,
      iridescenceIOR: 1.35,
      envMapIntensity: 1.4,
    });

    // Root Interactive Sculpture Group
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // 1. Outer Sovereign Filigree Halo Ring
    const outerRingGeo = new THREE.TorusGeometry(1.52, 0.085, 32, 128);
    const outerRing = new THREE.Mesh(outerRingGeo, primaryMetal);
    sculpture.add(outerRing);

    const outerEdgeGeo = new THREE.TorusGeometry(1.66, 0.026, 20, 128);
    const outerEdge = new THREE.Mesh(outerEdgeGeo, accentMetal);
    sculpture.add(outerEdge);

    // 24 Temple-inspired Gold Micro-Beads (Nakshi beading)
    const beadGeo = new THREE.SphereGeometry(0.052, 18, 18);
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const bead = new THREE.Mesh(beadGeo, accentMetal);
      bead.position.set(Math.cos(angle) * 1.52, Math.sin(angle) * 1.52, 0.09);
      sculpture.add(bead);

      const backBead = new THREE.Mesh(beadGeo, primaryMetal);
      backBead.position.set(Math.cos(angle) * 1.52, Math.sin(angle) * 1.52, -0.09);
      sculpture.add(backBead);
    }

    // 12 Radiant Outer Diamond Accents on Halo
    const diamondGeo = new THREE.OctahedronGeometry(0.075, 0);
    const colletGeo = new THREE.CylinderGeometry(0.08, 0.06, 0.08, 16);
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const r = 1.66;
      const mount = new THREE.Group();
      mount.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
      mount.rotation.z = angle - Math.PI / 2;

      const collet = new THREE.Mesh(colletGeo, accentMetal);
      collet.rotation.x = Math.PI / 2;
      mount.add(collet);

      const gem = new THREE.Mesh(diamondGeo, diamondMat);
      gem.position.z = 0.055;
      mount.add(gem);

      const gemBack = new THREE.Mesh(diamondGeo, diamondMat);
      gemBack.position.z = -0.055;
      mount.add(gemBack);

      sculpture.add(mount);
    }

    // 2. Sculpted 8-Petal Lotus Medallion Ring
    const innerHaloGeo = new THREE.TorusGeometry(0.96, 0.06, 24, 96);
    const innerHalo = new THREE.Mesh(innerHaloGeo, accentMetal);
    sculpture.add(innerHalo);

    const petalGeo = new THREE.SphereGeometry(0.24, 24, 24);
    petalGeo.scale(0.62, 1.48, 0.28);
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const petalGroup = new THREE.Group();
      petalGroup.rotation.z = angle;

      const petal = new THREE.Mesh(petalGeo, primaryMetal);
      petal.position.y = 0.92;
      petalGroup.add(petal);

      const petalTip = new THREE.Mesh(diamondGeo, diamondMat);
      petalTip.scale.setScalar(0.85);
      petalTip.position.set(0, 1.19, 0.045);
      petalGroup.add(petalTip);

      sculpture.add(petalGroup);
    }

    // 3. Diagonal Interlocking Filigree Orbit Rings (smooth counter-rotation)
    const orbitGroupA = new THREE.Group();
    const orbitRingAGeo = new THREE.TorusGeometry(1.98, 0.018, 16, 128);
    const orbitRingA = new THREE.Mesh(orbitRingAGeo, accentMetal);
    orbitGroupA.add(orbitRingA);
    const satGeo = new THREE.OctahedronGeometry(0.06, 0);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const sat = new THREE.Mesh(satGeo, diamondMat);
      sat.position.set(Math.cos(a) * 1.98, Math.sin(a) * 1.98, 0);
      orbitGroupA.add(sat);
    }
    orbitGroupA.rotation.set(0.55, 0.3, 0);
    sculpture.add(orbitGroupA);

    const orbitGroupB = new THREE.Group();
    const orbitRingBGeo = new THREE.TorusGeometry(2.14, 0.012, 16, 128);
    const orbitRingB = new THREE.Mesh(orbitRingBGeo, primaryMetal);
    orbitGroupB.add(orbitRingB);
    orbitGroupB.rotation.set(-0.62, 0.42, 0.25);
    sculpture.add(orbitGroupB);

    // 4. Center Bezel Setting & Sovereign Faceted Gemstone
    const bezelGeo = new THREE.TorusGeometry(0.58, 0.09, 28, 64);
    const bezel = new THREE.Mesh(bezelGeo, accentMetal);
    sculpture.add(bezel);

    const centerBackingGeo = new THREE.CylinderGeometry(0.54, 0.48, 0.14, 32);
    const centerBacking = new THREE.Mesh(centerBackingGeo, primaryMetal);
    centerBacking.rotation.x = Math.PI / 2;
    sculpture.add(centerBacking);

    const centerGemGeo = new THREE.OctahedronGeometry(0.56, 1);
    centerGemGeo.scale(1, 1.12, 0.72);
    const centerGemMesh = new THREE.Mesh(centerGemGeo, centerGem);
    centerGemMesh.position.z = 0.06;
    sculpture.add(centerGemMesh);

    const centerGemBack = new THREE.Mesh(centerGemGeo, centerGem);
    centerGemBack.position.z = -0.06;
    sculpture.add(centerGemBack);

    // 5. Top 4-Point Heritage Crown Finial
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 1.92, 0);
    const bailGeo = new THREE.TorusGeometry(0.14, 0.036, 16, 36);
    const bail = new THREE.Mesh(bailGeo, accentMetal);
    bail.position.y = -0.14;
    crownGroup.add(bail);

    const starSpikeGeo = new THREE.ConeGeometry(0.08, 0.28, 4);
    const topSpike = new THREE.Mesh(starSpikeGeo, accentMetal);
    topSpike.position.y = 0.16;
    crownGroup.add(topSpike);
    const botSpike = new THREE.Mesh(starSpikeGeo, accentMetal);
    botSpike.rotation.z = Math.PI;
    botSpike.position.y = -0.04;
    crownGroup.add(botSpike);
    const leftSpike = new THREE.Mesh(starSpikeGeo, accentMetal);
    leftSpike.rotation.z = Math.PI / 2;
    leftSpike.position.set(-0.14, 0.06, 0);
    crownGroup.add(leftSpike);
    const rightSpike = new THREE.Mesh(starSpikeGeo, accentMetal);
    rightSpike.rotation.z = -Math.PI / 2;
    rightSpike.position.set(0.14, 0.06, 0);
    crownGroup.add(rightSpike);

    const crownGem = new THREE.Mesh(diamondGeo, diamondMat);
    crownGem.scale.setScalar(0.95);
    crownGem.position.set(0, 0.06, 0.05);
    crownGroup.add(crownGem);
    sculpture.add(crownGroup);

    // 6. Suspended Lower Drop Pearl Pendant
    const dropGroup = new THREE.Group();
    dropGroup.position.set(0, -1.7, 0);
    const dropStemGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.24, 12);
    const dropStem = new THREE.Mesh(dropStemGeo, accentMetal);
    dropStem.position.y = -0.12;
    dropGroup.add(dropStem);

    const dropCapGeo = new THREE.ConeGeometry(0.12, 0.14, 16);
    const dropCap = new THREE.Mesh(dropCapGeo, accentMetal);
    dropCap.position.y = -0.26;
    dropGroup.add(dropCap);

    const pearlGeo = new THREE.SphereGeometry(0.17, 28, 28);
    pearlGeo.scale(0.88, 1.18, 0.88);
    const pearlMesh = new THREE.Mesh(pearlGeo, pearlMat);
    pearlMesh.position.y = -0.44;
    dropGroup.add(pearlMesh);
    sculpture.add(dropGroup);

    // 7. Ambient Golden Bokeh Dust Particles
    const particleCount = 110;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 2.1 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.78;
      positions[i * 3 + 2] = r * Math.cos(phi) * 0.6;
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleTex = createSoftParticleTexture();
    const particlesMat = new THREE.PointsMaterial({
      color: PRESETS.gold.particleColor,
      map: particleTex,
      size: 0.12,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // Smooth Drag-to-Orbit & Inertia State
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotX = 0.08;
    let targetRotY = -0.35;
    let currentRotX = 0.08;
    let currentRotY = -0.35;
    let velX = 0;
    let velY = 0;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      setIsDragging(true);
      lastX = e.clientX;
      lastY = e.clientY;
      velX = 0;
      velY = 0;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      // Subtle light shimmer following cursor
      warmLight.position.x = -2.2 + nx * 3.8;
      warmLight.position.y = 1.6 - ny * 2.5;

      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      velY = dx * 0.0085;
      velX = dy * 0.006;
      targetRotY += velY;
      targetRotX = Math.max(-0.85, Math.min(0.85, targetRotX + velX));
    };

    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      setIsDragging(false);
      renderer.domElement.releasePointerCapture?.(e.pointerId);
    };

    const resetView = () => {
      targetRotX = 0.08;
      targetRotY = -0.35;
      velX = 0;
      velY = 0;
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // Expose live material refs for preset switching
    materialsRef.current = {
      primaryMetal,
      accentMetal,
      centerGem,
      warmLight,
      rimLight,
      particlesMat,
      resetView,
    };

    // Responsive ResizeObserver
    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Animation Loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (!dragging) {
        if (!prefersReducedMotion) {
          targetRotY += 0.0042;
        }
        // Damped inertia
        targetRotY += velY * 0.92;
        targetRotX = Math.max(-0.85, Math.min(0.85, targetRotX + velX * 0.92));
        velX *= 0.92;
        velY *= 0.92;
      }

      currentRotX += (targetRotX - currentRotX) * 0.09;
      currentRotY += (targetRotY - currentRotY) * 0.09;

      sculpture.rotation.x = currentRotX;
      sculpture.rotation.y = currentRotY;
      sculpture.position.y = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.08;

      if (!prefersReducedMotion) {
        orbitGroupA.rotation.z = elapsed * 0.22;
        orbitGroupB.rotation.z = -elapsed * 0.16;
        dropGroup.rotation.z = Math.sin(elapsed * 1.6) * 0.06;
        particles.rotation.y = elapsed * 0.045;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);

      envTarget.dispose();
      pmremGenerator.dispose();
      particleTex.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      outerRingGeo.dispose();
      outerEdgeGeo.dispose();
      beadGeo.dispose();
      diamondGeo.dispose();
      colletGeo.dispose();
      innerHaloGeo.dispose();
      petalGeo.dispose();
      orbitRingAGeo.dispose();
      orbitRingBGeo.dispose();
      satGeo.dispose();
      bezelGeo.dispose();
      centerBackingGeo.dispose();
      centerGemGeo.dispose();
      bailGeo.dispose();
      starSpikeGeo.dispose();
      dropStemGeo.dispose();
      dropCapGeo.dispose();
      pearlGeo.dispose();

      primaryMetal.dispose();
      accentMetal.dispose();
      diamondMat.dispose();
      centerGem.dispose();
      pearlMat.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      materialsRef.current = null;
    };
  }, []);

  const activePreset = PRESETS[preset];

  return (
    <div className="relative">
      {/* Decorative Offset Champagne-Gold Hairline Frame */}
      <div
        aria-hidden="true"
        className="hidden sm:block absolute -inset-2.5 rounded-2xl border border-[#C89D58]/45 translate-x-2 translate-y-2 pointer-events-none"
      />

      <div
        className="relative aspect-[4/3] sm:aspect-[16/12] w-full overflow-hidden rounded-2xl border border-[#C89D58]/75 shadow-[0_28px_70px_-20px_rgba(54,12,17,0.52)] transition-colors duration-700"
        style={{
          background: `radial-gradient(circle at 50% 44%, ${activePreset.glowCss} 0%, ${activePreset.bgFrom} 46%, ${activePreset.bgTo} 100%)`,
        }}
      >
        {/* Subtle concentric studio sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,244,214,0.16),transparent_58%)]"
        />

        {/* Real-Time Interactive WebGL 3D Canvas */}
        {webglReady ? (
          <div
            ref={containerRef}
            className={`absolute inset-0 select-none touch-none ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
            aria-label="Interactive 3D luxury jewellery showcase — drag to rotate 360 degrees"
          />
        ) : (
          /* Graceful Interactive 3D Parallax Fallback (for non-WebGL browsers) */
          <div
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = (e.clientX - rect.left) / rect.width - 0.5;
              const y = (e.clientY - rect.top) / rect.height - 0.5;
              setTilt({ rx: -y * 12, ry: x * 14 });
            }}
            onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
            className="absolute inset-0 flex items-center justify-center perspective-[1000px]"
          >
            <img
              src="/images/showcase-gold.jpg"
              alt="GVR Gold & Silver Heirloom Jewellery Showcase"
              className="h-full w-full object-cover transition-transform duration-200 ease-out"
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.06)`,
              }}
            />
          </div>
        )}

        {/* Top Bar — Live Interactive Hint + Reset Button */}
        <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#DFC084]/45 bg-[#1A0508]/55 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#FAF4EB] backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-[#DFC084]" />
            <span>Interactive 3D • Drag 360°</span>
          </span>

          {webglReady && (
            <button
              type="button"
              onClick={() => materialsRef.current?.resetView()}
              aria-label="Reset 3D camera angle"
              className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DFC084]/45 bg-[#1A0508]/60 text-[#DFC084] hover:bg-[#C89D58] hover:text-[#2E1A18] backdrop-blur-md transition cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Bottom Glass Bar — Live Metal Switcher & Caption */}
        <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#FAF4EB]/85 font-medium drop-shadow-sm">
            {activePreset.tag}
          </span>

          <div className="inline-flex items-center gap-1 rounded-full border border-[#DFC084]/40 bg-[#1A0508]/65 p-1 backdrop-blur-md self-start sm:self-auto">
            {(["gold", "silver", "rose"] as MetalPreset[]).map((key) => {
              const p = PRESETS[key];
              const active = preset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreset(key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] transition cursor-pointer ${
                    active
                      ? "bg-[#FAF4EB] text-[#2E1A18] shadow-sm"
                      : "text-[#FAF4EB]/80 hover:text-[#DFC084]"
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full bg-gradient-to-br ${p.swatch} ring-1 ring-black/20`}
                  />
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
