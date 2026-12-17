import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { qualitySettings } from '../core/quality';
import { getGame } from '../core/store';
import { heatLevel, heatTarget } from '../core/heat';
import type { ApplianceId } from '../core/types';
import { L, ParticleSystem, type V3 } from './Effects';
import { lightState } from './shared';

const EMBERS = L({ n: 14, rate: 3.5, life: [1.1, 1.9], size: [0.012, 0.022], grow: 0.6, colors: ['#ffb347', '#ff8a2a', '#ffd27a'], origin: [0, 0.3, 0.0], spread: [0.3, 0.03, 0.1], vel: [0, 0.35, 0.08], velRand: [0.12, 0.12, 0.05], g: -0.05, opacity: 1, basic: true });
const POOL_STEAM = L({ n: 22, rate: 5, life: [3, 4.5], size: [0.2, 0.32], grow: 2.4, colors: ['#ffffff', '#eaf9ff'], origin: [4.6, -0.02, 0], spread: [3.2, 0, 1.5], vel: [0, 0.14, 0], velRand: [0.05, 0.04, 0.05], g: 0, opacity: 0.22 });
const POOL_EXHAUST = L({ n: 14, rate: 4, life: [1.2, 2.0], size: [0.1, 0.17], grow: 2.4, colors: ['#ffffff', '#eaf9ff'], origin: [-0.17, 0.8, 0], spread: [0.1, 0, 0.1], vel: [0, 0.5, 0], velRand: [0.08, 0.12, 0.08], g: 0, opacity: 0.4 });
const BED_SHIMMER = L({ n: 12, rate: 3, life: [1.8, 2.6], size: [0.09, 0.16], grow: 2.2, colors: ['#ffe6c4', '#ffd7a8'], origin: [0, 0.45, 0.06], spread: [0.55, 0, 0.02], vel: [0, 0.32, 0.02], velRand: [0.04, 0.06, 0.02], g: 0, opacity: 0.12 });
const GARAGE_WARM = L({ n: 14, rate: 5, life: [1.0, 1.6], size: [0.1, 0.18], grow: 2.4, colors: ['#ffe6c4', '#ffd7a8'], origin: [0, 0.27, 0.32], spread: [0.15, 0.08, 0.02], vel: [0, -0.2, 1.0], velRand: [0.12, 0.1, 0.18], g: 0, opacity: 0.12 });

const flameMat = (c: string) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.92, depthWrite: false, blending: THREE.AdditiveBlending });
const FLAME_OUT = flameMat('#ff8a1f');
const FLAME_IN = flameMat('#ffd25a');
const FLAME_CORE = flameMat('#fff3b8');
const FLAME_GEO = new THREE.ConeGeometry(0.06, 0.32, 8);
const GLOW_MAT = new THREE.MeshBasicMaterial({ color: '#ff6a1c', transparent: true, opacity: 0.0, depthWrite: false });
const LED_ON = new THREE.MeshBasicMaterial({ color: '#ffb23a' });

const FLAMES: Array<{ x: number; z: number; s: number; ph: number }> = [
  { x: -0.3, z: 0.0, s: 0.8, ph: 0.3 },
  { x: -0.15, z: 0.04, s: 1.1, ph: 1.7 },
  { x: 0.0, z: -0.02, s: 1.35, ph: 3.1 },
  { x: 0.16, z: 0.04, s: 1.05, ph: 4.4 },
  { x: 0.3, z: 0.0, s: 0.8, ph: 5.2 },
];

function Fireplace({ level, q }: { level: { current: number }; q: number }) {
  const flames = useRef<Array<THREE.Group | null>>([]);
  const light = useRef<THREE.PointLight>(null);
  const glow = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    const lv = level.current;
    flames.current.forEach((g, i) => {
      if (!g) return;
      const f = FLAMES[i];
      const flick = 0.85 + Math.sin(t * 9 + f.ph) * 0.12 + Math.sin(t * 17 + f.ph * 2) * 0.08;
      const k = lv * f.s * flick;
      g.scale.set(0.9 + Math.sin(t * 7 + f.ph) * 0.08, Math.max(0.001, k), 0.9);
      g.rotation.z = Math.sin(t * 5 + f.ph) * 0.1;
      g.visible = lv > 0.02;
    });
    if (glow.current) {
      (glow.current.material as THREE.MeshBasicMaterial).opacity = lv * (0.5 + Math.sin(t * 3) * 0.1);
      glow.current.visible = lv > 0.02;
    }
    if (light.current) {
      const dark = lightState.dark;
      light.current.intensity = lv * (1.3 + dark * 3.4) * (0.9 + Math.sin(t * 11) * 0.07 + Math.sin(t * 23) * 0.04);
    }
  });
  return (
    <>
      <mesh ref={glow} material={GLOW_MAT} position={[0, 0.235, -0.02]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.7, 0.3]} />
      </mesh>
      {FLAMES.map((f, i) => (
        <group key={i} position={[f.x, 0.23, f.z]} ref={(r) => (flames.current[i] = r)}>
          <mesh geometry={FLAME_GEO} material={FLAME_OUT} position={[0, 0.16, 0]} renderOrder={5} />
          <mesh geometry={FLAME_GEO} material={FLAME_IN} position={[0, 0.12, 0.005]} scale={[0.62, 0.72, 0.62]} renderOrder={6} />
          <mesh geometry={FLAME_GEO} material={FLAME_CORE} position={[0, 0.08, 0.01]} scale={[0.3, 0.4, 0.3]} renderOrder={7} />
        </group>
      ))}
      <pointLight ref={light} position={[0, 0.6, 0.9]} color="#ff9a4a" intensity={0} distance={7.5} decay={1.6} />
      <ParticleSystem em={EMBERS} intensityRef={level} quality={q} />
    </>
  );
}

function Led({ position, level }: { position: V3; level: { current: number } }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (ref.current) ref.current.visible = level.current > 0.2;
  });
  return (
    <mesh ref={ref} position={position} material={LED_ON}>
      <boxGeometry args={[0.03, 0.012, 0.01]} />
    </mesh>
  );
}

const GLOW_STRIP = new THREE.MeshBasicMaterial({ color: '#ff8a3d', transparent: true, opacity: 0, depthWrite: false });

function GlowStrip({ position, size, level, max }: { position: V3; size: [number, number]; level: { current: number }; max: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    const m = ref.current;
    if (!m) return;
    m.visible = level.current > 0.02;
    (m.material as THREE.MeshBasicMaterial).opacity = level.current * max * (0.85 + Math.sin(s.clock.elapsedTime * 2) * 0.1);
  });
  return (
    <mesh ref={ref} position={position} material={GLOW_STRIP.clone()} renderOrder={5}>
      <planeGeometry args={size} />
    </mesh>
  );
}

/**
 * Working-state visuals of the four heating appliances: flames and room light,
 * pool steam, warm grille glow and warm air. They are drawn only while the
 * appliance is running, so broken units look cold and plain.
 */
export function AmbientEffects({ id }: { id: ApplianceId }) {
  const level = useRef({ current: 0 });
  const quality = getGame().quality;
  const q = qualitySettings(quality).particles;
  useFrame((_s, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const paused = getGame().speedMode === 'pause';
    const target = heatTarget(id);
    if (!paused) level.current.current += (target - level.current.current) * Math.min(1, dt * (target > level.current.current ? 1.2 : 2.2));
    if (level.current.current < 0.003 && target === 0) level.current.current = 0;
    heatLevel[id] = level.current.current;
  });
  const lv = level.current;
  switch (id) {
    case 'fireplace':
      return <Fireplace level={lv} q={q} />;
    case 'poolHeater':
      return (
        <>
          <ParticleSystem em={POOL_EXHAUST} intensityRef={lv} quality={q} />
          <ParticleSystem em={POOL_STEAM} intensityRef={lv} quality={q} />
          <Led position={[0.3, 0.55, 0.288]} level={lv} />
        </>
      );
    case 'bedroomHeater':
      return (
        <>
          <GlowStrip position={[0, 0.385, 0.052]} size={[1.16, 0.026]} level={lv} max={0.85} />
          <GlowStrip position={[0, 0.2, 0.058]} size={[1.1, 0.07]} level={lv} max={0.25} />
          <ParticleSystem em={BED_SHIMMER} intensityRef={lv} quality={q} />
        </>
      );
    case 'garageHeater':
      return (
        <>
          <GlowStrip position={[0, 0.28, 0.226]} size={[0.38, 0.22]} level={lv} max={0.45} />
          <ParticleSystem em={GARAGE_WARM} intensityRef={lv} quality={q} />
        </>
      );
    default:
      return null;
  }
}
