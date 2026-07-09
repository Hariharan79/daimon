"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Slider } from "@/components/ui/Slider";
import type { SceneProps } from "@/content/types";
import { sceneHudPanelClassName } from "@/lib/engine/draw";
import { BLUE, GREEN, GREY_B, RED, YELLOW } from "@/lib/colors";
import { numericGradient } from "@/lib/math/gradient";
import type { ScalarField } from "@/lib/math/gradient";
import { useSettingsStore } from "@/state/settings";

type Preset = "paraboloid" | "saddle" | "ripple";

const options: Array<{ label: string; value: Preset }> = [
  { label: "Paraboloid", value: "paraboloid" },
  { label: "Saddle", value: "saddle" },
  { label: "Ripple", value: "ripple" },
];

function canUseWebGL(): boolean {
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
}

function fieldFor(preset: Preset): ScalarField {
  if (preset === "saddle") return (x, y) => 0.28 * (x * x - y * y);
  if (preset === "ripple") return (x, y) => 0.8 * Math.sin(1.5 * x) * Math.cos(1.25 * y);
  return (x, y) => 0.17 * (x * x + y * y) - 0.8;
}

function SurfaceMesh({ f }: { f: ScalarField }) {
  const geometry = useMemo(() => {
    const size = 4;
    const n = 56;
    const positions: number[] = [];
    const indices: number[] = [];
    for (let iy = 0; iy <= n; iy += 1) {
      for (let ix = 0; ix <= n; ix += 1) {
        const x = -size + (2 * size * ix) / n;
        const y = -size + (2 * size * iy) / n;
        positions.push(x, f(x, y), y);
      }
    }
    for (let iy = 0; iy < n; iy += 1) {
      for (let ix = 0; ix < n; ix += 1) {
        const a = iy * (n + 1) + ix;
        indices.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, [f]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={GREY_B} roughness={0.65} metalness={0.05} transparent opacity={0.58} side={THREE.DoubleSide} />
    </mesh>
  );
}

function SliceCurve({ f, a, b, axis }: { f: ScalarField; a: number; b: number; axis: "x" | "y" }) {
  const points = useMemo(() => {
    return Array.from({ length: 110 }, (_, i) => {
      const u = -4 + (8 * i) / 109;
      const x = axis === "x" ? a : u;
      const y = axis === "x" ? u : b;
      return new THREE.Vector3(x, f(x, y) + 0.018, y);
    });
  }, [a, axis, b, f]);
  return <Line points={points} color={axis === "x" ? BLUE : GREEN} lineWidth={2} />;
}

function Tangents({ f, a, b }: { f: ScalarField; a: number; b: number }) {
  const grad = numericGradient(f, a, b);
  const z = f(a, b);
  const xLine = [new THREE.Vector3(a - 0.65, z - grad.x * 0.65, b), new THREE.Vector3(a + 0.65, z + grad.x * 0.65, b)];
  const yLine = [new THREE.Vector3(a, z - grad.y * 0.65, b - 0.65), new THREE.Vector3(a, z + grad.y * 0.65, b + 0.65)];
  return (
    <>
      <Line points={xLine} color={YELLOW} lineWidth={3} />
      <Line points={yLine} color={RED} lineWidth={3} />
      <mesh position={[a, z + 0.04, b]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshBasicMaterial color={YELLOW} />
      </mesh>
    </>
  );
}

function SceneGroup({ f, a, b, active }: { f: ScalarField; a: number; b: number; active: boolean }) {
  const group = useRef<THREE.Group>(null);
  const reduced = useSettingsStore((state) => state.effectiveReducedMotion());
  const speed = useSettingsStore((state) => state.speed);
  useFrame((_, dt) => {
    if (group.current && active && !reduced) group.current.rotation.y += dt * (Math.PI / 180) * speed;
  });
  return (
    <group ref={group}>
      <SurfaceMesh f={f} />
      <SliceCurve f={f} a={a} b={b} axis="x" />
      <SliceCurve f={f} a={a} b={b} axis="y" />
      <Tangents f={f} a={a} b={b} />
      <mesh position={[a, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 3.2]} />
        <meshBasicMaterial color={BLUE} transparent opacity={0.12} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, b]} rotation={[Math.PI / 2, 0, Math.PI / 2]}>
        <planeGeometry args={[8, 3.2]} />
        <meshBasicMaterial color={GREEN} transparent opacity={0.12} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function WebGLFallback() {
  return (
    <div className="flex h-full items-center justify-center bg-[var(--bg-scene)] px-6 text-center font-mono text-sm leading-6 text-[var(--text-dim)]">
      Surface preview requires WebGL. Use the sliders below to inspect the derivative readout.
    </div>
  );
}

export function SurfaceSlicer({ active }: SceneProps) {
  const [preset, setPreset] = useState<Preset>("paraboloid");
  const [a, setA] = useState(0.8);
  const [b, setB] = useState(-0.7);
  const [hasWebGL, setHasWebGL] = useState(false);
  const f = useMemo(() => fieldFor(preset), [preset]);
  const grad = numericGradient(f, a, b);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setHasWebGL(canUseWebGL()));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="grid gap-3 p-3">
      <div className="relative h-[360px] overflow-hidden bg-[var(--bg-scene)]">
        {hasWebGL ? (
          <Canvas camera={{ position: [5.5, 4.2, 6.2], fov: 45 }} gl={{ antialias: true }}>
            <ambientLight intensity={0.65} />
            <directionalLight position={[5, 8, 4]} intensity={1.4} />
            <SceneGroup f={f} a={a} b={b} active={active} />
            <OrbitControls enablePan={false} enableDamping dampingFactor={0.08} />
          </Canvas>
        ) : (
          <WebGLFallback />
        )}
        <div className={sceneHudPanelClassName}>
          <div>fx = {grad.x.toFixed(3)}</div>
          <div>fy = {grad.y.toFixed(3)}</div>
        </div>
      </div>
      <SegmentedControl label="Surface" value={preset} options={options} onChange={setPreset} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="x=a" value={a} min={-2.6} max={2.6} step={0.02} formatValue={(value) => value.toFixed(2)} onChange={setA} />
        <Slider label="y=b" value={b} min={-2.6} max={2.6} step={0.02} formatValue={(value) => value.toFixed(2)} onChange={setB} />
      </div>
    </div>
  );
}
