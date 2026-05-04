"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { vertexShader, fragmentShader } from "@/lib/shaders/obsidian";

function Orb() {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const mouseTarget = useRef({ x: 0, y: 0 });
  const mouseLerped = useRef({ x: 0, y: 0 });
  const scrollVel = useRef(0);
  const lastScrollY = useRef(0);
  const { viewport } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uMorphAmount: { value: 0.45 },
      uColorCore: { value: new THREE.Color("#050507") },
      uColorRim: { value: new THREE.Color("#00F0FF") },
      uColorAccent: { value: new THREE.Color("#FF2EC4") },
    }),
    [],
  );

  useFrame((state, delta) => {
    if (!matRef.current || !meshRef.current) return;

    // Mouse follow with smooth interp
    const m = state.mouse;
    mouseTarget.current.x = m.x;
    mouseTarget.current.y = m.y;
    mouseLerped.current.x +=
      (mouseTarget.current.x - mouseLerped.current.x) * 0.045;
    mouseLerped.current.y +=
      (mouseTarget.current.y - mouseLerped.current.y) * 0.045;

    // Scroll velocity (only on browser)
    if (typeof window !== "undefined") {
      const sy = window.scrollY;
      const dy = Math.abs(sy - lastScrollY.current);
      scrollVel.current = scrollVel.current * 0.92 + dy * 0.04;
      lastScrollY.current = sy;
    }

    // Set uniforms
    matRef.current.uniforms.uTime.value += delta;
    matRef.current.uniforms.uMouse.value.set(
      mouseLerped.current.x,
      mouseLerped.current.y,
    );
    matRef.current.uniforms.uScroll.value = Math.min(scrollVel.current, 4);
    matRef.current.uniforms.uMorphAmount.value =
      0.45 + Math.min(scrollVel.current * 0.06, 0.25);

    // Subtle slow rotation independent of mouse
    meshRef.current.rotation.y += delta * 0.05;
  });

  // Scale to fit viewport on mobile
  const scale = Math.min(viewport.width, viewport.height) * 0.42;

  return (
    <mesh ref={meshRef} scale={scale}>
      <icosahedronGeometry args={[1, 64]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={false}
        side={THREE.FrontSide}
      />
    </mesh>
  );
}

export default function HeroOrb() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 4], fov: 45 }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#000000", 1);
        }}
      >
        <ambientLight intensity={0.2} />
        <Orb />
      </Canvas>
    </div>
  );
}
