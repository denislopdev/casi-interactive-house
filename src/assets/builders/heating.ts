import * as THREE from 'three';
import { bx, C, cy, grp, M, sp, tor, type Builder, type ModelResult } from '../kit';

const result = (root: THREE.Group, parts: Record<string, THREE.Object3D> = {}): ModelResult => ({ root, parts });

/**
 * Gas fireplace with a stone surround, glass front, ceramic logs and a wooden
 * mantel. Origin: floor, centred on the wall; the wall is at local z = -0.25
 * and the room is toward +z. The flames themselves are drawn by the ambient
 * effects, so the firebox here is dark and empty of fire.
 */
export const gasFireplace: Builder = () => {
  const root = grp();
  const stone = M('#a99f92', { rough: 0.9 });
  const stoneDark = M('#8d8377', { rough: 0.95 });
  const plaster = M('#e6dccb', { rough: 0.95 });
  const wood = M(C.woodMid, { rough: 0.55 });
  const woodDark = M(C.woodDark, { rough: 0.6 });
  const soot = M('#15110f', { rough: 1 });

  bx(root, 1.62, 0.06, 0.66, stoneDark, 0, 0.03, 0.04, 0.012);
  bx(root, 1.5, 1.2, 0.05, stone, 0, 0.66, -0.225, 0.01);
  for (const x of [-0.6, 0.6]) {
    bx(root, 0.3, 1.14, 0.46, stone, x, 0.63, 0.0, 0.02);
    for (let i = 0; i < 5; i++) bx(root, 0.3, 0.012, 0.47, stoneDark, x, 0.2 + i * 0.2, 0.0, 0.002);
  }
  bx(root, 0.92, 0.36, 0.46, stone, 0, 1.0, 0.0, 0.02);
  for (let i = 0; i < 4; i++) bx(root, 0.93, 0.012, 0.47, stoneDark, 0, 0.88 + i * 0.09, 0.0, 0.002);

  bx(root, 0.9, 0.72, 0.04, soot, 0, 0.48, -0.2, 0.004);
  bx(root, 0.04, 0.72, 0.36, soot, -0.43, 0.48, -0.02, 0.004);
  bx(root, 0.04, 0.72, 0.36, soot, 0.43, 0.48, -0.02, 0.004);
  bx(root, 0.9, 0.04, 0.4, M('#2b2522', { rough: 0.9 }), 0, 0.14, -0.02, 0.004);
  const log = M('#6b4a34', { rough: 0.95 });
  const logs: THREE.Object3D[] = [];
  for (const [x, z, r, len, ry] of [
    [-0.12, -0.05, 0.06, 0.55, 0.2],
    [0.14, 0.03, 0.055, 0.5, -0.25],
    [0.0, -0.12, 0.05, 0.6, 0.05],
  ] as Array<[number, number, number, number, number]>) {
    const l = cy(root, r, r, len, log, x, 0.21, z, 8);
    l.rotation.z = Math.PI / 2;
    l.rotation.y = ry;
    logs.push(l);
  }
  const glass = bx(root, 0.9, 0.72, 0.012, M('#9fc3d4', { opacity: 0.18, rough: 0.05, metal: 0.2 }), 0, 0.48, 0.19, 0.004);
  glass.castShadow = false;
  bx(root, 0.94, 0.03, 0.03, M(C.black, { rough: 0.4, metal: 0.6 }), 0, 0.125, 0.2, 0.006);
  bx(root, 0.94, 0.03, 0.03, M(C.black, { rough: 0.4, metal: 0.6 }), 0, 0.845, 0.2, 0.006);

  bx(root, 1.2, 0.8, 0.3, plaster, 0, 1.64, -0.1, 0.02);
  bx(root, 1.26, 0.04, 0.34, stoneDark, 0, 2.04, -0.08, 0.01);

  bx(root, 1.72, 0.07, 0.56, wood, 0, 1.215, 0.03, 0.02);
  bx(root, 1.72, 0.03, 0.5, woodDark, 0, 1.17, 0.0, 0.01);

  cy(root, 0.07, 0.07, 0.02, M('#f6f1e8', { rough: 0.3 }), -0.5, 1.265, 0.04, 20).rotation.x = Math.PI / 2;
  cy(root, 0.06, 0.06, 0.012, M('#2a2f33'), -0.5, 1.265, 0.05, 20).rotation.x = Math.PI / 2;
  const vase = cy(root, 0.05, 0.035, 0.18, M(C.teal, { rough: 0.4 }), 0.5, 1.34, 0.0, 12);
  vase.castShadow = true;
  for (const [x, y, a] of [
    [0.5, 1.5, 0.1],
    [0.46, 1.48, -0.3],
    [0.54, 1.47, 0.4],
  ] as Array<[number, number, number]>) {
    const s = sp(root, 0.035, M(C.pink, { rough: 0.8 }), x, y, 0.0, 8, 6);
    s.rotation.z = a;
  }
  cy(root, 0.03, 0.03, 0.2, M('#fff6e0', { rough: 0.6 }), 0.1, 1.325, 0.08, 10);
  cy(root, 0.03, 0.03, 0.14, M('#fff6e0', { rough: 0.6 }), 0.22, 1.29, 0.06, 10);
  bx(root, 0.34, 0.26, 0.025, M(C.woodDark), -0.05, 1.7, 0.055, 0.008);
  bx(root, 0.28, 0.2, 0.012, M('#9ec4d6', { rough: 0.6 }), -0.05, 1.7, 0.07, 0.004);

  const knob = cy(root, 0.025, 0.025, 0.03, M('#c9a24b', { metal: 0.8, rough: 0.3 }), 0.6, 0.28, 0.24, 12);
  knob.rotation.x = Math.PI / 2;
  void logs;
  return result(root);
};

/**
 * Outdoor gas pool heater: weatherproof cabinet on a concrete pad, louvered
 * front, top exhaust fan, control panel and two PVC pipes toward the pool (+x).
 */
export const poolHeater: Builder = () => {
  const root = grp();
  const body = M('#dfe5e8', { rough: 0.35, metal: 0.15 });
  const trim = M('#2f6f8f', { rough: 0.4, metal: 0.3 });
  const dark = M('#1f272c', { rough: 0.5 });
  const pvc = M('#eef2f3', { rough: 0.4 });

  bx(root, 1.15, 0.05, 0.75, M('#b9bbbd', { rough: 0.95 }), 0, 0.025, 0, 0.01);
  bx(root, 0.92, 0.62, 0.52, body, 0, 0.36, 0, 0.05);
  bx(root, 0.96, 0.06, 0.56, trim, 0, 0.7, 0, 0.025);
  bx(root, 0.96, 0.05, 0.56, trim, 0, 0.08, 0, 0.02);
  bx(root, 0.5, 0.36, 0.03, dark, -0.17, 0.34, 0.265, 0.01);
  for (let i = 0; i < 9; i++) bx(root, 0.46, 0.012, 0.04, M('#8fa3ad', { metal: 0.6, rough: 0.35 }), -0.17, 0.2 + i * 0.037, 0.282, 0.004);
  bx(root, 0.24, 0.4, 0.02, M('#cfd8dc', { rough: 0.35, metal: 0.2 }), 0.3, 0.34, 0.265, 0.01);
  bx(root, 0.15, 0.07, 0.012, dark, 0.3, 0.5, 0.28, 0.004);
  bx(root, 0.1, 0.035, 0.008, M('#5be6ff', { emissive: '#3bc9e6', emissiveIntensity: 0.7 }), 0.3, 0.5, 0.287, 0.003);
  for (const y of [0.38, 0.28]) {
    const k = cy(root, 0.035, 0.035, 0.03, M('#eceff1', { rough: 0.4 }), 0.3, y, 0.285, 14);
    k.rotation.x = Math.PI / 2;
    bx(root, 0.012, 0.03, 0.012, M('#e0392f'), 0.3, y + 0.012, 0.302, 0.002);
  }
  const gauge = cy(root, 0.045, 0.045, 0.025, M('#f7f7f4', { rough: 0.3 }), 0.3, 0.17, 0.285, 16);
  gauge.rotation.x = Math.PI / 2;
  bx(root, 0.006, 0.04, 0.006, M('#e0392f'), 0.3, 0.17, 0.3, 0.001).rotation.z = 0.8;

  const ring = tor(root, 0.19, 0.018, M(C.darkSteel, { metal: 0.7, rough: 0.35 }), -0.17, 0.735, 0);
  ring.rotation.x = Math.PI / 2;
  cy(root, 0.19, 0.19, 0.01, dark, -0.17, 0.72, 0, 20);
  const fan = grp(root, -0.17, 0.745, 0);
  for (let i = 0; i < 4; i++) {
    const blade = bx(fan, 0.3, 0.008, 0.07, M('#5c6a72', { rough: 0.4, metal: 0.4 }), 0, 0, 0, 0.003);
    blade.rotation.y = (i * Math.PI) / 4;
  }
  cy(fan, 0.025, 0.025, 0.02, M(C.steel, { metal: 0.8 }), 0, 0, 0, 10);

  const pipeA = cy(root, 0.05, 0.05, 0.62, pvc, 0.7, 0.2, 0.1, 12);
  pipeA.rotation.z = Math.PI / 2;
  const pipeB = cy(root, 0.05, 0.05, 0.62, pvc, 0.7, 0.34, -0.06, 12);
  pipeB.rotation.z = Math.PI / 2;
  for (const [z, y] of [
    [0.1, 0.2],
    [-0.06, 0.34],
  ] as Array<[number, number]>) {
    sp(root, 0.062, pvc, 1.0, y, z, 10, 8);
    cy(root, 0.05, 0.05, y, pvc, 1.0, y / 2, z, 12);
    cy(root, 0.062, 0.062, 0.035, M('#2f6f8f', { rough: 0.4 }), 0.46, y, z, 12).rotation.z = Math.PI / 2;
  }
  for (const x of [-0.4, 0.4]) for (const z of [-0.2, 0.2]) cy(root, 0.03, 0.03, 0.03, M(C.black), x, 0.065, z, 8);
  return result(root, { fan });
};

/**
 * Baseboard-style bedroom heater: long low profile with rounded end caps, a
 * louvered front, a top outlet grille and a thermostat dial. Wall at local
 * z = -0.06, room toward +z.
 */
export const bedroomHeater: Builder = () => {
  const root = grp();
  const shell = M('#f1ece2', { rough: 0.4, metal: 0.08 });
  const shellDark = M('#d8d1c3', { rough: 0.45 });
  const w = 1.3;
  const h = 0.4;

  bx(root, w, 0.04, 0.1, shellDark, 0, 0.075, 0.0, 0.015);
  bx(root, w - 0.02, 0.28, 0.1, shell, 0, 0.23, 0.0, 0.03);
  for (const x of [-w / 2 + 0.005, w / 2 - 0.005]) {
    const cap = cy(root, 0.145, 0.145, 0.1, shell, x, 0.23, 0.0, 18);
    cap.rotation.x = Math.PI / 2;
    cap.scale.set(0.55, 1, 1);
  }
  for (let i = 0; i < 6; i++) bx(root, w - 0.08, 0.012, 0.035, M('#b9b2a4', { rough: 0.5 }), 0, 0.14 + i * 0.038, 0.055, 0.004);
  bx(root, w - 0.12, 0.03, 0.08, M('#2b2f33', { rough: 0.6 }), 0, 0.385, 0.0, 0.008);
  for (let i = 0; i < 24; i++) bx(root, 0.026, 0.034, 0.083, shell, -0.57 + i * 0.05, 0.385, 0.0, 0.002);
  bx(root, w - 0.04, 0.025, 0.1, shellDark, 0, 0.1, 0.0, 0.01);

  const dial = cy(root, 0.04, 0.04, 0.03, M('#3a4046', { rough: 0.4 }), w / 2 - 0.12, 0.23, 0.065, 16);
  dial.rotation.x = Math.PI / 2;
  bx(root, 0.012, 0.03, 0.012, M('#ff7a3d', { emissive: '#ff5a1d', emissiveIntensity: 0.3 }), w / 2 - 0.12, 0.245, 0.083, 0.002);
  bx(root, 0.03, 0.012, 0.01, M('#7be08a', { emissive: '#35c25a', emissiveIntensity: 0.6 }), w / 2 - 0.2, 0.3, 0.052, 0.003);

  for (const x of [-w / 2 + 0.18, w / 2 - 0.18]) {
    bx(root, 0.07, 0.2, 0.025, M(C.steel, { metal: 0.7, rough: 0.35 }), x, 0.2, -0.045, 0.006);
    cy(root, 0.012, 0.012, 0.06, M(C.steel, { metal: 0.8 }), x, 0.05, -0.015, 8);
  }
  void h;
  return result(root);
};

/**
 * Gas-fired unit heater: gunmetal cabinet with louvered discharge, rear fan,
 * wall bracket, flue pipe and gas supply line. Wall at local z = -0.25.
 */
export const garageHeater: Builder = () => {
  const root = grp();
  const cab = M('#6d7a84', { rough: 0.45, metal: 0.45 });
  const cabDark = M('#4d5963', { rough: 0.5, metal: 0.4 });
  const steel = M(C.steel, { metal: 0.85, rough: 0.3 });

  bx(root, 0.62, 0.62, 0.04, M('#59636b', { metal: 0.5, rough: 0.5 }), 0, 0.28, -0.23, 0.01);
  for (const x of [-0.24, 0.24]) for (const y of [0.05, 0.5]) cy(root, 0.018, 0.018, 0.03, steel, x, y, -0.205, 8).rotation.x = Math.PI / 2;
  bx(root, 0.52, 0.4, 0.4, cab, 0, 0.28, -0.0, 0.04);
  bx(root, 0.54, 0.04, 0.42, cabDark, 0, 0.5, 0.0, 0.015);
  bx(root, 0.54, 0.04, 0.42, cabDark, 0, 0.06, 0.0, 0.015);
  bx(root, 0.4, 0.28, 0.02, M('#171c20', { rough: 0.6 }), 0, 0.28, 0.2, 0.008);
  const louvres = grp(root, 0, 0.28, 0.215);
  for (let i = 0; i < 7; i++) {
    const l = bx(louvres, 0.4, 0.022, 0.06, M('#8a98a2', { metal: 0.7, rough: 0.35 }), 0, -0.12 + i * 0.04, 0, 0.004);
    l.rotation.x = 0.55;
  }
  const fan = grp(root, 0, 0.28, 0.02);
  for (let i = 0; i < 5; i++) {
    const b = bx(fan, 0.3, 0.07, 0.01, M('#2c3338', { rough: 0.5, metal: 0.4 }), 0, 0, 0, 0.003);
    b.rotation.z = (i * Math.PI) / 5;
    b.rotation.x = 0.25;
  }
  cy(fan, 0.035, 0.035, 0.05, steel, 0, 0, 0, 10).rotation.x = Math.PI / 2;
  const guard = tor(root, 0.17, 0.008, steel, 0, 0.28, 0.185);
  void guard;

  bx(root, 0.14, 0.1, 0.06, M('#2d3439', { rough: 0.5 }), 0.34, 0.2, -0.03, 0.01);
  bx(root, 0.07, 0.025, 0.012, M('#7be08a', { emissive: '#35c25a', emissiveIntensity: 0.6 }), 0.34, 0.22, 0.003, 0.003);
  bx(root, 0.07, 0.025, 0.012, M('#ffb23a', { emissive: '#ff8a1d', emissiveIntensity: 0.4 }), 0.34, 0.18, 0.003, 0.003);

  const flue = cy(root, 0.055, 0.055, 0.34, steel, -0.14, 0.7, -0.08, 14);
  cy(root, 0.07, 0.07, 0.04, steel, -0.14, 0.88, -0.08, 14);
  const elbow = cy(root, 0.055, 0.055, 0.18, steel, -0.14, 0.97, -0.17, 14);
  elbow.rotation.x = Math.PI / 2;
  void flue;
  const gas = M('#2b2d30', { rough: 0.6, metal: 0.4 });
  cy(root, 0.022, 0.022, 0.44, gas, 0.2, 0.74, -0.12, 10);
  cy(root, 0.022, 0.022, 0.16, gas, 0.2, 0.52, -0.04, 10).rotation.x = Math.PI / 2;
  bx(root, 0.07, 0.015, 0.015, M('#2f6fd9', { rough: 0.5 }), 0.2, 0.84, -0.12, 0.004);
  sp(root, 0.026, gas, 0.2, 0.52, 0.04, 8, 6);
  return result(root, { fan });
};

/** Wall pegboard with tools, mounted at the garage wall next to the heater. */
export const toolBoard: Builder = () => {
  const root = grp();
  bx(root, 0.72, 0.7, 0.03, M('#c9b48c', { rough: 0.9 }), 0, 0.35, 0, 0.006);
  const holes = M('#8b7a58', { rough: 1 });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) bx(root, 0.02, 0.02, 0.005, holes, -0.28 + c * 0.08, 0.08 + r * 0.14, 0.017, 0.001);
  const hammer = grp(root, -0.22, 0.4, 0.03);
  bx(hammer, 0.035, 0.3, 0.03, M(C.woodLight, { rough: 0.7 }), 0, 0, 0, 0.008);
  bx(hammer, 0.16, 0.06, 0.04, M(C.darkSteel, { metal: 0.8, rough: 0.35 }), 0, 0.16, 0, 0.008);
  const wrench = grp(root, -0.06, 0.38, 0.03);
  bx(wrench, 0.03, 0.34, 0.015, M(C.steel, { metal: 0.9, rough: 0.25 }), 0, 0, 0, 0.005);
  bx(wrench, 0.09, 0.05, 0.015, M(C.steel, { metal: 0.9, rough: 0.25 }), 0, 0.18, 0, 0.005);
  const saw = grp(root, 0.12, 0.4, 0.03);
  bx(saw, 0.2, 0.28, 0.01, M('#b9c3c9', { metal: 0.8, rough: 0.3 }), 0, 0.02, 0, 0.003);
  bx(saw, 0.06, 0.1, 0.03, M('#e0a526', { rough: 0.6 }), 0, -0.17, 0, 0.01);
  const sd = grp(root, 0.27, 0.42, 0.03);
  bx(sd, 0.03, 0.12, 0.03, M('#e0392f', { rough: 0.6 }), 0, -0.1, 0, 0.01);
  bx(sd, 0.012, 0.2, 0.012, M(C.steel, { metal: 0.9 }), 0, 0.06, 0, 0.002);
  for (const x of [-0.3, 0.3]) bx(root, 0.06, 0.06, 0.04, M(C.darkSteel), x, 0.06, 0.02, 0.006);
  const frost = grp(root, 0, 0, 0);
  const ice = M('#cfefff', { rough: 0.15, emissive: '#7fd0ff', emissiveIntensity: 0.35 });
  const spots: Array<[number, number, number]> = [[-0.22, 0.4, 0.1], [-0.06, 0.38, 0.12], [0.12, 0.42, 0.09], [0.27, 0.45, 0.07], [-0.3, 0.1, 0.06], [0.3, 0.1, 0.06], [0, 0.62, 0.05], [-0.3, 0.6, 0.05], [0.3, 0.62, 0.05]];
  for (const [x, y, sz] of spots) {
    const c = bx(frost, sz * 0.6, sz * 1.5, sz * 0.6, ice, x, y, 0.045, 0.004);
    c.rotation.z = (x * 7) % 0.6;
    c.rotation.y = 0.5;
  }
  frost.visible = false;
  return result(root, { frost });
};
