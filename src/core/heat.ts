import { sim } from '../sim/sim';
import { roomAt } from '../world/layout';
import { getGame } from './store';
import type { ApplianceId } from './types';

/** Appliances that give off heat (or flame) while working. */
export const HEATERS: readonly ApplianceId[] = ['fireplace', 'poolHeater', 'bedroomHeater', 'garageHeater'];

export const isHeater = (id: ApplianceId) => HEATERS.includes(id);

const healthy = (s: string) => s === 'working' || s === 'inUse' || s === 'fixed';

/** 0 or 1: should this heating appliance be running right now (smoothed by the caller)? */
export function heatTarget(id: ApplianceId): number {
  const a = getGame().appl[id];
  if (!healthy(a.state)) return 0;
  const h = sim.hour;
  const used = a.users > 0;
  switch (id) {
    case 'fireplace':
      return used || (h >= 17.5 && h < 23.5) || (h >= 6 && h < 8.5) ? 1 : 0;
    case 'poolHeater':
      return h >= 6.5 && h < 19.5 ? 1 : 0;
    case 'bedroomHeater':
      return used || h < 9 || h >= 18.5 ? 1 : 0;
    case 'garageHeater':
      return used || sim.agents.some((p) => !p.pet && roomAt(p.x, p.z) === 'garage') ? 1 : 0;
    default:
      return 0;
  }
}

/** Smoothed 0..1 "how hot is it running" per heater, written by the scene. */
export const heatLevel: Partial<Record<ApplianceId, number>> = {};
