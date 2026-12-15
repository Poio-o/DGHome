import type { PlayerDigimon } from './digimon.models';

export type IncubatorSlotStatus = 'EMPTY' | 'INCUBATING' | 'READY';

export interface EggPoolPreview {
  speciesId: string;
  speciesName: string;
  generation: string;
  spriteUrl: string;
  weight: number;
}

export interface IncubatorSlot {
  slotNumber: number;
  status: IncubatorSlotStatus;
  eggItemId: string | null;
  eggName: string | null;
  eggDescription: string | null;
  eggIconUrl: string | null;
  placedAt: string | null;
  hatchReadyAt: string | null;
  stepsContributed: number;
  remainingSeconds: number;
  totalDurationSeconds: number;
  progressPercent: number;
  possibleSpecies: EggPoolPreview[];
}

export interface IncubatorStateResponse {
  maxSlots: number;
  needsStarter: boolean;
  slots: IncubatorSlot[];
}

export interface StarterEggOption {
  itemId: string;
  name: string;
  description: string;
  iconUrl: string;
  hatchDurationMinutes: number;
  possibleSpecies: EggPoolPreview[];
}

export interface HatchResult {
  slotNumber: number;
  eggItemId: string;
  digimon: PlayerDigimon;
}