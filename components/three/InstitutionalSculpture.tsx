"use client";

import React, { useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import * as THREE from "three";

interface SculptureMeshProps {
  isActive: boolean;
  shouldReduceMotion: boolean;
}

/**
 * Procedural dark emerald & brushed gold metallic sculpture with damped pointer tracking.
 */
function SculptureMesh({ isActive, shouldReduceMotion }: SculptureMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const idleTimeRef = useRef(0);

  useFrame((state, delta) => {
    if (!isActive || shouldReduceMotion || !groupRef.current) return;

    const clampedDelta = Math.min(delta, 0.05);
    idleTimeRef.current += clampedDelta;

    // Gentle orbital drift + subtle pointer damping
    const targetRotX = state.pointer.y * 0.25 + Math.sin(idleTimeRef.current * 0.35) * 0.08;
    const targetRotY = state.pointer.x * 0.4 + idleTimeRef.current * 0.18;

    groupRef.current.rotation.x = THREE.MathUtils.damp(
      groupRef.current.rotation.x,
      targetRotX,
      3.5,
      clampedDelta
    );
    groupRef.current.rotation.y = THREE.MathUtils.damp(
      groupRef.current.rotation.y,
      targetRotY,
      3.5,
      clampedDelta
    );

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += clampedDelta * 0.14;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z -= clampedDelta * 0.1;
    }
  });

  return (
    <Float
      enabled={isActive && !shouldReduceMotion}
      speed={1.5}
      rotationIntensity={0.2}
      floatIntensity={0.4}
    >
      <group ref={groupRef} scale={0.95}>
        {/* Core Institutional Dark Emerald Torus Knot */}
        <mesh castShadow receiveShadow>
          <torusKnotGeometry args={[0.92, 0.26, 180, 32, 2, 3]} />
          <meshPhysicalMaterial
            color="#06402B"
            metalness={0.84}
            roughness={0.22}
            clearcoat={0.55}
            clearcoatRoughness={0.18}
            envMapIntensity={1.4}
          />
        </mesh>

        {/* Inner Interlocking Brushed Gold Ring */}
        <mesh
          ref={innerRingRef}
          rotation={[Math.PI / 3, Math.PI / 6, 0]}
        >
          <torusGeometry args={[1.52, 0.032, 24, 120]} />
          <meshStandardMaterial
            color="#D4AF37"
            metalness={0.95}
            roughness={0.26}
            envMapIntensity={1.6}
          />
        </mesh>

        {/* Outer Interlocking Brushed Gold Ring */}
        <mesh
          ref={outerRingRef}
          rotation={[-Math.PI / 4, Math.PI / 3, 0]}
        >
          <torusGeometry args={[1.76, 0.022, 24, 120]} />
          <meshStandardMaterial
            color="#E5C158"
            metalness={0.94}
            roughness={0.3}
            envMapIntensity={1.5}
          />
        </mesh>
      </group>
    </Float>
  );
}

export interface InstitutionalSculptureProps {
  className?: string;
}

/**
 * Procedural React Three Fiber scene with zero external .glb/.hdr downloads.
 * Automatically pauses rendering when scrolled out of view via IntersectionObserver.
 */
export default function InstitutionalSculpture({
  className = "",
}: InstitutionalSculptureProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(true);
  const shouldReduceMotion = Boolean(useReducedMotion());

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.05, rootMargin: "80px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const frameloop = !isInView
    ? "never"
    : shouldReduceMotion
    ? "demand"
    : "always";

  return (
    <div
      ref={containerRef}
      aria-label="Interactive procedural dark emerald and gold geometric sculpture"
      role="img"
      className={`relative w-full h-full ${className}`}
    >
      <Canvas
        dpr={[1, 2]}
        frameloop={frameloop}
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        className="w-full h-full"
      >
        {/* Soft Studio Lighting */}
        <ambientLight intensity={0.35} />
        <directionalLight
          position={[5, 6, 5]}
          intensity={1.7}
          color="#FFF8E7"
        />
        <directionalLight
          position={[-5, -3, -4]}
          intensity={0.85}
          color="#6EE7B7"
        />
        <pointLight
          position={[0, 3, 4]}
          intensity={1.1}
          color="#ABF67E"
          distance={12}
        />

        {/* 100% Procedural Studio Environment (Zero External Network Downloads) */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.5}
            color="#FFFFFF"
            position={[0, 5, 2]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[8, 3, 1]}
          />
          <Lightformer
            form="circle"
            intensity={2}
            color="#FDE68A"
            position={[5, 1, 3]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={3}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#6EE7B7"
            position={[-5, -1, 2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[6, 3, 1]}
          />
          <Lightformer
            form="ring"
            intensity={1.4}
            color="#ABF67E"
            position={[0, -4, -3]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={5}
          />
        </Environment>

        <SculptureMesh
          isActive={isInView}
          shouldReduceMotion={shouldReduceMotion}
        />
      </Canvas>
    </div>
  );
}
