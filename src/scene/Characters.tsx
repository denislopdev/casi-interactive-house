import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { buildHuman, buildPet, HUMAN_SPECS, type HumanRig, type PetRig } from '../assets/builders/characters';
import { buildModel } from '../assets/registry';
import { sim } from '../sim/sim';
import type { Agent } from '../sim/agent';
import { applyHuman, applyPet, humanTarget, petTarget, zeroJoints, zeroPet } from './poses';
import { simBus } from '../sim/bus';
import { getGame } from '../core/store';

const sin = Math.sin;

const bubbleCache = new Map<string, THREE.CanvasTexture>();
function bubbleTexture(text: string) {
  let t = bubbleCache.get(text);
  if (t) return t;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#14323a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 86, 28);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(110, 92);
  ctx.lineTo(128, 120);
  ctx.lineTo(146, 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(112, 88, 32, 8);
  ctx.fillStyle = /!|#|\$/.test(text) ? '#d9482f' : text === '♥' ? '#e6446f' : '#14323a';
  ctx.font = '800 54px system-ui, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = 54;
  while (ctx.measureText(text).width > 210 && size > 20) {
    size -= 4;
    ctx.font = `800 ${size}px system-ui, "Segoe UI", sans-serif`;
  }
  ctx.fillText(text, 128, 52);
  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  bubbleCache.set(text, t);
  return t;
}

let shadowTex: THREE.CanvasTexture | null = null;
function blobShadow() {
  if (!shadowTex) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(0,0,0,0.45)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    shadowTex = new THREE.CanvasTexture(c);
  }
  return shadowTex;
}

let puffTex: THREE.CanvasTexture | null = null;
function breathTexture() {
  if (!puffTex) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d')!;
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.6, 'rgba(235,248,255,0.5)');
    g.addColorStop(1, 'rgba(235,248,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    puffTex = new THREE.CanvasTexture(c);
  }
  return puffTex;
}

const BLANKET_A = new THREE.MeshStandardMaterial({ color: '#d9695a', roughness: 0.95, side: THREE.DoubleSide });
const BLANKET_B = new THREE.MeshStandardMaterial({ color: '#f1d2a0', roughness: 0.95, side: THREE.DoubleSide });

function buildBlanket(scale: number) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * scale, 0.26 * scale, 0.5 * scale, 12, 1, true), BLANKET_A);
  body.position.y = 0.26 * scale;
  body.scale.z = 0.85;
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.228 * scale, 0.236 * scale, 0.06 * scale, 12, 1, true), BLANKET_B);
  stripe.position.y = 0.16 * scale;
  stripe.scale.z = 0.85;
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.215 * scale, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.42), BLANKET_A);
  top.position.y = 0.48 * scale;
  top.scale.set(1, 0.55, 0.85);
  g.add(body, stripe, top);
  g.visible = false;
  return g;
}

interface View {
  blanket?: THREE.Group;
  puffs: THREE.Sprite[];
  warmK: number;
  agent: Agent;
  human?: HumanRig;
  pet?: PetRig;
  root: THREE.Group;
  outer: THREE.Group;
  bubble: THREE.Sprite;
  shadow: THREE.Mesh;
  j: ReturnType<typeof zeroJoints>;
  pj: ReturnType<typeof zeroPet>;
  bubbleText: string;
  hop: number;
  height: number;
}

function createView(agent: Agent): View {
  const outer = new THREE.Group();
  let human: HumanRig | undefined;
  let pet: PetRig | undefined;
  let root: THREE.Group;
  let height = 1.7;
  if (agent.pet) {
    pet = buildPet(agent.kind as 'dog' | 'cat');
    root = pet.root;
    height = agent.kind === 'dog' ? 0.9 : 0.6;
  } else {
    const spec = HUMAN_SPECS[agent.kind === 'tech' ? 'tech' : agent.kind];
    human = buildHuman(spec);
    root = human.root;
    height = human.height + 0.15;
    if (agent.kind === 'tech') {
      const c = buildModel('toolCase').root;
      c.name = 'case';
      c.position.set(0.02, -0.16, 0.05);
      c.rotation.y = Math.PI / 2;
      human.handR.add(c);
    }
  }
  outer.add(root);
  const puffs: THREE.Sprite[] = [];
  const mouth = human ? human.head : pet ? pet.head : null;
  if (mouth) {
    for (let i = 0; i < 2; i++) {
      const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: breathTexture(), transparent: true, depthWrite: false, opacity: 0 }));
      p.visible = false;
      p.renderOrder = 12;
      mouth.add(p);
      puffs.push(p);
    }
  }
  let blanket: THREE.Group | undefined;
  if (human && agent.kind !== 'tech') {
    blanket = buildBlanket(HUMAN_SPECS[agent.kind as 'man' | 'woman' | 'child'].scale);
    human.spine.add(blanket);
  }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobShadow(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  shadow.scale.setScalar(agent.pet ? 0.7 : 0.9);
  shadow.renderOrder = 1;
  outer.add(shadow);
  const sm = new THREE.SpriteMaterial({ map: bubbleTexture('!'), transparent: true, depthTest: false });
  const bubble = new THREE.Sprite(sm);
  bubble.scale.set(1.0, 0.5, 1);
  bubble.position.y = height + 0.4;
  bubble.visible = false;
  bubble.renderOrder = 20;
  outer.add(bubble);
  return { agent, human, pet, root, outer, bubble, shadow, j: zeroJoints(), pj: zeroPet(), bubbleText: '', hop: 0, height, blanket, puffs, warmK: 0 };
}

export function Characters() {
  const group = useRef<THREE.Group>(null);
  const views = useMemo(() => [...sim.agents, sim.tech].map(createView), []);

  useEffect(() => {
    const off = simBus.on((e) => {
      if (e.type === 'cheer') views.forEach((v) => (v.hop = 1));
    });
    return () => {
      off();
    };
  }, [views]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const g = getGame();
    const paused = g.speedMode === 'pause';
    const step = Math.min(dt, 0.05);
    const k = 1 - Math.exp(-step * 12);
    for (const v of views) {
      const a = v.agent;
      v.outer.visible = a.visible;
      if (!a.visible) continue;
      v.outer.position.set(a.x, a.y, a.z);
      v.outer.rotation.y = a.yaw;
      let anim = a.overlay ? a.overlay.anim : a.anim;
      const chill = a.chill;
      const asleep = anim === 'sleep' || anim === 'petSleep';
      const wrapped = chill > 0.55 && (a.chillSource === 'fireplace' || a.chillSource === 'bedroomHeater');
      if (chill > 0.5 && !a.overlay && (anim === 'stand' || anim === 'petSit') && !a.moving) anim = a.pet ? 'shiver' : wrapped ? 'blanket' : 'shiver';
      const moving = a.moving && !a.overlay;
      const pin = { anim, moving, speed: a.speedNow, phase: a.phase, t: paused ? 0 : t, hasCase: a.hasCase };
      if (v.human) {
        const tgt = humanTarget(v.human, pin);
        if (chill > 0.35 && !asleep && !paused) {
          const c = Math.min(1, (chill - 0.35) / 0.4);
          tgt.bodyY += sin(t * 44) * 0.006 * c;
          tgt.hdY += sin(t * 31) * 0.05 * c;
          tgt.spX += sin(t * 37) * 0.02 * c;
        }
        applyHuman(v.human, tgt, k, v.j);
        if (v.blanket) {
          const want = wrapped ? 1 : 0;
          v.warmK += (want - v.warmK) * Math.min(1, step * 5);
          v.blanket.visible = v.warmK > 0.04;
          v.blanket.scale.setScalar(Math.max(0.01, v.warmK));
        }
        const c = v.human.handR.getObjectByName('case');
        if (c) c.visible = a.hasCase;
        v.shadow.visible = !a.ghost || anim === 'sit' || anim === 'tv' || anim === 'eat';
        if (anim === 'sleep' || anim === 'sunbathe') v.shadow.visible = false;
      } else if (v.pet) {
        const tgt = petTarget(v.pet, pin);
        if (chill > 0.35 && !asleep && !paused) {
          const c = Math.min(1, (chill - 0.35) / 0.4);
          tgt.bodyY += sin(t * 46) * 0.007 * c;
          tgt.headY += sin(t * 30) * 0.05 * c;
        }
        applyPet(v.pet, tgt, k, v.pj);
        v.shadow.visible = anim !== 'petSwim';
      }
      v.shadow.position.y = 0.03 - a.y;
      v.puffs.forEach((p, i) => {
        const on = chill > 0.5 && !asleep;
        if (!on) {
          p.visible = false;
          return;
        }
        const ph = ((t * 0.55 + i * 0.5) % 1 + 1) % 1;
        p.visible = true;
        const s = (a.pet ? 0.05 : 0.09) + ph * (a.pet ? 0.16 : 0.26);
        p.scale.set(s, s, 1);
        p.position.set(0, (v.human ? 0.1 : 0.02) + ph * 0.1, (v.human ? 0.16 : 0.2) + ph * 0.22);
        (p.material as THREE.SpriteMaterial).opacity = Math.sin(Math.min(1, ph * 1.3) * Math.PI) * 0.8 * Math.min(1, (chill - 0.4) * 3);
      });
      const b = a.bubble;
      if (b) {
        if (v.bubbleText !== b.text) {
          v.bubbleText = b.text;
          (v.bubble.material as THREE.SpriteMaterial).map = bubbleTexture(b.text);
          (v.bubble.material as THREE.SpriteMaterial).needsUpdate = true;
        }
        v.bubble.visible = true;
        v.bubble.position.y = v.height + 0.4 + Math.sin(t * 5) * 0.03 - a.y * 0;
      } else if (v.bubble.visible) {
        v.bubble.visible = false;
        v.bubbleText = '';
      }
    }
  });

  return (
    <group ref={group} name="characters">
      {views.map((v) => (
        <primitive key={v.agent.id} object={v.outer} />
      ))}
    </group>
  );
}
