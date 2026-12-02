import type { FarmThemeId } from './farm.models';

export interface PlayerDigimon {
  id: string;
  userId: string;
  nickname: string;
  speciesId: string;
  speciesName: string;
  generation: string;   // 'Baby I', 'Baby II', 'Rookie', 'Champion', 'Ultimate', 'Mega'
  attribute: string;    // 'Vaccine', 'Virus', 'Data', 'Free'
  type: string;         // 'Dragon', 'Beast', 'Machine', etc.
  spriteUrl: string;
  fullImageUrl?: string;
  level: number;
  currentExp: number;
  maxExp: number;
  friendship: number;   // 0 a 100
  hunger: number;       // 0 a 100
  fatigue: number;      // 0 a 100
  talent?: number;      // 0 a 100
  isFarmWalking: boolean;
  isWalking: boolean;
  farmMap?: FarmThemeId;

  baseHp: number;
  baseSp: number;
  baseAtk: number;
  baseDef: number;
  baseInt: number;
  baseSpi: number;
  baseSpd: number;

  npHp: number;
  npSp: number;
  npAtk: number;
  npDef: number;
  npInt: number;
  npSpi: number;
  npSpd: number;

  bonusHp: number;
  bonusSp: number;
  bonusAtk: number;
  bonusDef: number;
  bonusInt: number;
  bonusSpi: number;
  bonusSpd: number;

  description?: string;
}

export const MAX_WALKING_DIGIMONS = 4;

export type EvolutionDirection = 'evolve' | 'de-evolve';

export interface EvolutionMissingRequirement {
  field: string;
  label: string;
  required: number | string;
  current: number | string;
  missingAmount?: number;
}

export interface EvolutionBranchOption {
  pathId: number;
  direction: EvolutionDirection;
  toSpeciesId: string;
  toSpeciesName: string;
  toGeneration: string;
  toAttribute: string;
  toType: string;
  toSpriteUrl: string;
  toFullImageUrl: string;
  toDescription: string;
  toBaseStats: {
    hp: number;
    sp: number;
    atk: number;
    def: number;
    int: number;
    spi: number;
    spd: number;
  };
  isUnlocked: boolean;
  canEvolve: boolean;
  priorityScore: number;
  requirements: {
    minLevel: number;
    minFriendship: number;
    minHp: number;
    minSp: number;
    minAtk: number;
    minDef: number;
    minInt: number;
    minSpi: number;
    minSpd: number;
    requiredItemId: string | null;
    requiresUnlockedEncyclopedia?: boolean;
  };
  missing: EvolutionMissingRequirement[];
}

export interface DigimonEvolutionsResponse {
  digimonId: string;
  currentSpeciesId: string;
  currentSpeciesName: string;
  evolutions: EvolutionBranchOption[];
  deEvolutions: EvolutionBranchOption[];
}

export interface EvolveDigimonResponse {
  direction: EvolutionDirection;
  previousSpeciesId: string;
  previousSpeciesName: string;
  newSpeciesId: string;
  newSpeciesName: string;
  consumedItemId: string | null;
  encyclopediaUnlocked: boolean;
  digimon: PlayerDigimon;
}