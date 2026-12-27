"use client";

import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { RotateCcw, X } from "lucide-react";
import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

type MetalFinish = "gold" | "silver";
type FocusView = "full" | "pendant" | "beads";

const VIEW_PRESETS: Record<
  FocusView,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  full: { label: "Full Haram", pos: [0, 2.3, 4.4], target: [0, -0.05, 0] },
  pendant: { label: "Center Pendant", pos: [0.25, 1.05, 1.95], target: [0, -0.85, 0.25] },
  beads: { label: "Bead Work", pos: [1.35, 1.25, 2.1], target: [0.65, -0.45, 0.1] },
};

function TempleNecklaceMesh({ finish }: { finish: MetalFinish }) {
  const groupRef = useRef<THREE.Group | null>(null);

  const isGold = finish === "gold";
  const primaryColor = isGold ? "#E8BA55" : "#E5EAF0";
  const accentColor = isGold ? "#FAD988" : "#FFFFFF";
  const gemColor = isGold ? "#9E0D25" : "#1D4ED8";
  const gemEmissive = isGold ? "#38030C" : "#0A1B4D";
  const sideGemColor = isGold ? "#0C734C" : "#38BDF8";

  // Smooth parabolic U-curve for the sculpted South Indian temple haram arc
  const curve = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const angle = Math.PI * 0.12 + t * Math.PI * 0.76;
      const x = Math.cos(angle) * 1.55;
      const y = 1.05 - Math.sin(angle) * 1.85;
      const z = Math.sin(angle) * 0.25;
      pts.push(new THREE.Vector3(x, y, z));
    }
    return new THREE.CatmullRomCurve3(pts);
  }, []);

  const linkFrames = useMemo(() => {
    const count = 17;
    return Array.from({ length: count }, (_, i) => {
      const t = 0.04 + (i / (count - 1)) * 0.92;
      const pos = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const rotZ = Math.atan2(tangent.y, tangent.x);
      return { pos, rotZ, index: i };
    });
  }, [curve]);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.35) * 0.1;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.12, 0]}>
      {/* Smooth braided back gold cord / structural chain */}
      <mesh castShadow>
        <tubeGeometry args={[curve, 128, 0.036, 20, false]} />
        <meshPhysicalMaterial
          color={primaryColor}
          metalness={1}
          roughness={0.18}
          clearcoat={0.7}
          envMapIntensity={1.6}
        />
      </mesh>

      {/* Individually sculpted floral scalloped nakshi links along arc */}
      {linkFrames.map(({ pos, rotZ, index }) => {
        const isCenter = index === 8;
        if (isCenter) return null; // center occupied by pendant
        const distFromCenter = Math.abs(index - 8);
        const scale = 1.18 - distFromCenter * 0.045;
        return (
          <group
            key={index}
            position={[pos.x, pos.y, pos.z + 0.02]}
            rotation={[0, 0, rotZ]}
            scale={scale}
          >
            {/* Solid embossed link backing */}
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.125, 0.145, 0.055, 24]} />
              <meshPhysicalMaterial
                color={primaryColor}
                metalness={1}
                roughness={0.14}
                clearcoat={0.85}
                envMapIntensity={1.8}
              />
            </mesh>
            {/* Outer micro-beaded gold rim */}
            <mesh>
              <torusGeometry args={[0.132, 0.018, 12, 24]} />
              <meshPhysicalMaterial
                color={accentColor}
                metalness={1}
                roughness={0.1}
                envMapIntensity={2}
              />
            </mesh>
            {/* Center gemstone cabochon (alternating ruby/gold) */}
            <mesh position={[0, 0, 0.036]}>
              <octahedronGeometry args={[0.048, 1]} />
              {index % 2 === 0 ? (
                <meshPhysicalMaterial
                  color={gemColor}
                  emissive={gemEmissive}
                  emissiveIntensity={0.4}
                  roughness={0.04}
                  metalness={0.08}
                  clearcoat={1}
                  ior={1.77}
                  envMapIntensity={2.2}
                />
              ) : (
                <meshPhysicalMaterial
                  color={accentColor}
                  metalness={1}
                  roughness={0.08}
                  clearcoat={1}
                />
              )}
            </mesh>
            {/* Delicate lower hanging ghungroo drop bead */}
            <mesh position={[0, -0.175, 0]} castShadow>
              <sphereGeometry args={[0.036, 16, 16]} />
              <meshPhysicalMaterial
                color={accentColor}
                metalness={1}
                roughness={0.11}
                envMapIntensity={1.9}
              />
            </mesh>
          </group>
        );
      })}

      {/* Sculpted Centerpiece Sovereign Temple Medallion Pendant */}
      <group position={[0, -0.92, 0.25]}>
        {/* Outer scalloped halo disc */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.42, 0.09, 40]} />
          <meshPhysicalMaterial
            color={primaryColor}
            metalness={1}
            roughness={0.13}
            clearcoat={0.9}
            envMapIntensity={1.85}
          />
        </mesh>

        {/* 16 Temple Nakshi Gold Beads circling pendant */}
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.39, Math.sin(a) * 0.39, 0.045]}
              castShadow
            >
              <sphereGeometry args={[0.048, 16, 16]} />
              <meshPhysicalMaterial
                color={accentColor}
                metalness={1}
                roughness={0.09}
                envMapIntensity={2}
              />
            </mesh>
          );
        })}

        {/* Raised sculpted inner bezel ring */}
        <mesh position={[0, 0, 0.058]}>
          <torusGeometry args={[0.21, 0.042, 20, 48]} />
          <meshPhysicalMaterial
            color={accentColor}
            metalness={1}
            roughness={0.1}
            envMapIntensity={2}
          />
        </mesh>

        {/* Center Faceted Sovereign Ruby / Sapphire Gemstone */}
        <mesh position={[0, 0, 0.085]} scale={[1, 1.12, 0.62]}>
          <octahedronGeometry args={[0.19, 1]} />
          <meshPhysicalMaterial
            color={gemColor}
            emissive={gemEmissive}
            emissiveIntensity={0.45}
            roughness={0.03}
            metalness={0.06}
            clearcoat={1}
            transmission={0.45}
            thickness={0.7}
            ior={1.77}
            envMapIntensity={2.4}
          />
        </mesh>

        {/* Side Emerald / Ice Sapphire Accent Stones */}
        {[-0.27, 0.27].map((sx, idx) => (
          <mesh key={idx} position={[sx, 0, 0.068]}>
            <octahedronGeometry args={[0.058, 0]} />
            <meshPhysicalMaterial
              color={sideGemColor}
              roughness={0.05}
              clearcoat={1}
              envMapIntensity={2.2}
            />
          </mesh>
        ))}

        {/* Bottom Clustered Ghungroo Fringe Drops */}
        {[-0.24, -0.14, -0.05, 0.05, 0.14, 0.24].map((dx, i) => {
          const yDrop = -0.49 - (i === 2 || i === 3 ? 0.07 : i === 1 || i === 4 ? 0.035 : 0);
          return (
            <group key={i} position={[dx, yDrop, 0.01]}>
              <mesh position={[0, 0.06, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.09, 10]} />
                <meshPhysicalMaterial color={accentColor} metalness={1} roughness={0.14} />
              </mesh>
              <mesh castShadow>
                <sphereGeometry args={[0.048, 18, 18]} />
                <meshPhysicalMaterial
                  color={accentColor}
                  metalness={1}
                  roughness={0.1}
                  envMapIntensity={2.1}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function CameraLerp({
  controlsRef,
  goalPosRef,
  goalTargetRef,
}: {
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
  goalPosRef: React.MutableRefObject<THREE.Vector3 | null>;
  goalTargetRef: React.MutableRefObject<THREE.Vector3 | null>;
}) {
  useFrame(({ camera }, delta) => {
    if (!goalPosRef.current || !goalTargetRef.current || !controlsRef.current) return;
    const alpha = 1 - Math.exp(-5.5 * Math.min(delta, 0.05));
    camera.position.lerp(goalPosRef.current, alpha);
    controlsRef.current.target.lerp(goalTargetRef.current, alpha);
    controlsRef.current.update();
    if (
      camera.position.distanceTo(goalPosRef.current) < 0.02 &&
      controlsRef.current.target.distanceTo(goalTargetRef.current) < 0.02
    ) {
      goalPosRef.current = null;
      goalTargetRef.current = null;
    }
  });
  return null;
}

export function Necklace3DInspector({
  onClose,
  initialFocus = "full",
}: {
  onClose: () => void;
  initialFocus?: FocusView;
}) {
  const [finish, setFinish] = useState<MetalFinish>("gold");
  const [focus, setFocus] = useState<FocusView>(initialFocus);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const goalPosRef = useRef<THREE.Vector3 | null>(null);
  const goalTargetRef = useRef<THREE.Vector3 | null>(null);

  function selectView(view: FocusView) {
    setFocus(view);
    const preset = VIEW_PRESETS[view];
    goalPosRef.current = new THREE.Vector3(...preset.pos);
    goalTargetRef.current = new THREE.Vector3(...preset.target);
  }

  return (
    <div className="absolute inset-0 z-30 flex flex-col rounded-2xl border border-[#C89D58] bg-[radial-gradient(circle_at_50%_40%,#4A1219_0%,#24070B_65%,#120305_100%)] shadow-2xl overflow-hidden">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#C89D58]/30 bg-[#1A0508]/60 backdrop-blur-md">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#DFC084] font-semibold">
            Interactive 3D Jewellery Inspector
          </p>
          <p className="text-xs text-[#FAF4EB]/80">
            Drag to rotate 360° • Scroll / pinch to zoom
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Return to goldsmith photograph"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC084]/50 bg-[#4A1219] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FAF4EB] hover:bg-[#C89D58] hover:text-[#2E1A18] transition cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          <span>Back to Artisan</span>
        </button>
      </div>

      {/* Live 3D PBR Canvas */}
      <div className="relative flex-1 min-h-0">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: VIEW_PRESETS[initialFocus].pos, fov: 35 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.24,
          }}
        >
          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.6}
              color="#FFF4D8"
              position={[4, 6, 5]}
              rotation={[Math.PI / 4, 0, 0]}
              scale={[8, 6, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.5}
              color="#FFE2A8"
              position={[-5, 2, 3]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[6, 4, 1]}
            />
            <Lightformer
              form="ring"
              intensity={1.2}
              color="#FFFFFF"
              position={[0, 8, -2]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={10}
            />
          </Environment>

          <ambientLight intensity={0.4} color="#FFF4E0" />
          <directionalLight position={[4, 6, 5]} intensity={2.2} color="#FFF4DD" />
          <pointLight position={[-3, 1.5, 3]} intensity={6} color="#FFCF75" />
          <pointLight position={[3, -2, -2]} intensity={4} color="#DFC084" />

          <TempleNecklaceMesh finish={finish} />

          <ContactShadows
            position={[0, -1.75, 0]}
            opacity={0.45}
            scale={7}
            blur={2.4}
            far={4}
            color="#000000"
          />

          <CameraLerp
            controlsRef={controlsRef}
            goalPosRef={goalPosRef}
            goalTargetRef={goalTargetRef}
          />

          <OrbitControls
            ref={controlsRef}
            makeDefault
            target={VIEW_PRESETS[initialFocus].target}
            enableDamping
            dampingFactor={0.07}
            enablePan={false}
            minDistance={1.35}
            maxDistance={6.5}
            onStart={() => {
              goalPosRef.current = null;
              goalTargetRef.current = null;
            }}
          />
        </Canvas>
      </div>

      {/* Bottom Interactive Focus & Finish Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-[#C89D58]/30 bg-[#1A0508]/75 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["full", "pendant", "beads"] as FocusView[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => selectView(key)}
              className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] transition cursor-pointer ${
                focus === key
                  ? "bg-[#C89D58] text-[#2E1A18]"
                  : "border border-[#DFC084]/40 text-[#FAF4EB]/85 hover:border-[#DFC084]"
              }`}
            >
              {VIEW_PRESETS[key].label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => selectView("full")}
            aria-label="Reset 3D necklace view"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#DFC084]/40 text-[#DFC084] hover:bg-[#C89D58] hover:text-[#2E1A18] transition cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="inline-flex items-center gap-1 rounded-full border border-[#DFC084]/40 bg-[#2E1A18]/80 p-0.5">
          {(["gold", "silver"] as MetalFinish[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setFinish(m)}
              className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] transition cursor-pointer ${
                finish === m
                  ? "bg-[#FAF4EB] text-[#2E1A18]"
                  : "text-[#FAF4EB]/80 hover:text-[#DFC084]"
              }`}
            >
              {m === "gold" ? "22K Gold" : "92.5 Silver"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
