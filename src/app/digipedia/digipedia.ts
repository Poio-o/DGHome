import { Component, ElementRef, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { EncyclopediaService } from '../core/services/encyclopedia.service';
import { IconComponent } from '../shared/components/icon/icon';
import type { EncyclopediaEntry, EncyclopediaEvolutionRef } from '../core/models/encyclopedia.models';

export type DigipediaSortOption =
  | 'generation-asc'
  | 'generation-desc'
  | 'name-asc'
  | 'name-desc'
  | 'status-unlocked'
  | 'status-locked'
  | 'attribute-asc';

const DEFAULT_GENERATIONS = ['Baby I', 'Baby II', 'Rookie', 'Champion', 'Ultimate', 'Mega'];
const DEFAULT_ATTRIBUTES = ['Vaccine', 'Virus', 'Data', 'Free'];

const GENERATION_ORDER: Record<string, number> = {
  'baby i': 1,
  'baby ii': 2,
  rookie: 3,
  champion: 4,
  ultimate: 5,
  mega: 6,
  ultra: 7,
  armor: 8,
  hybrid: 9,
};

function getGenerationRank(generation: string): number {
  return GENERATION_ORDER[generation.trim().toLowerCase()] ?? 999;
}

function compareSpeciesId(a: EncyclopediaEntry, b: EncyclopediaEntry): number {
  return a.speciesId.localeCompare(b.speciesId, undefined, { numeric: true, sensitivity: 'base' });
}

function compareByGenerationAsc(a: EncyclopediaEntry, b: EncyclopediaEntry): number {
  const rankDiff = getGenerationRank(a.generation) - getGenerationRank(b.generation);
  if (rankDiff !== 0) return rankDiff;

  const genCmp = a.generation.localeCompare(b.generation, 'es', { sensitivity: 'base' });
  if (genCmp !== 0) return genCmp;

  return compareSpeciesId(a, b);
}

@Component({
  selector: 'app-digipedia',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, IconComponent],
  templateUrl: './digipedia.html',
  styleUrl: './digipedia.css',
})
export class Digipedia implements OnInit {
  readonly encyclopediaService = inject(EncyclopediaService);

  @ViewChild('gridScrollContainer') private gridScrollContainer?: ElementRef<HTMLElement>;

  readonly searchQuery = signal('');
  readonly filterGeneration = signal('ALL');
  readonly filterAttribute = signal('ALL');
  readonly filterStatus = signal<'ALL' | 'DISCOVERED' | 'LOCKED'>('ALL');
  readonly sortOption = signal<DigipediaSortOption>('generation-asc');

  readonly currentPage = signal(1);
  readonly pageSize = 24;

  readonly selectedEntry = signal<EncyclopediaEntry | null>(null);

  readonly generationOptions = computed(() => {
    const unique = new Set<string>(DEFAULT_GENERATIONS);
    for (const entry of this.encyclopediaService.entries()) {
      if (entry.generation?.trim()) {
        unique.add(entry.generation.trim());
      }
    }
    const sorted = Array.from(unique).sort((a, b) => {
      const rankDiff = getGenerationRank(a) - getGenerationRank(b);
      return rankDiff !== 0 ? rankDiff : a.localeCompare(b, 'es', { sensitivity: 'base' });
    });
    return ['ALL', ...sorted];
  });

  readonly attributeOptions = computed(() => {
    const unique = new Set<string>(DEFAULT_ATTRIBUTES);
    for (const entry of this.encyclopediaService.entries()) {
      if (!entry.attribute?.trim()) continue;
      for (const token of entry.attribute.split(',')) {
        const cleaned = token.trim();
        if (cleaned) unique.add(cleaned);
      }
    }
    return ['ALL', ...Array.from(unique)];
  });

  readonly hasActiveFilters = computed(
    () =>
      this.searchQuery().trim() !== '' ||
      this.filterGeneration() !== 'ALL' ||
      this.filterAttribute() !== 'ALL' ||
      this.filterStatus() !== 'ALL' ||
      this.sortOption() !== 'generation-asc'
  );

  readonly filteredEntries = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const gen = this.filterGeneration();
    const attr = this.filterAttribute();
    const status = this.filterStatus();
    const sort = this.sortOption();

    const filtered = this.encyclopediaService.entries().filter((entry) => {
      if (status === 'DISCOVERED' && !entry.isUnlocked) return false;
      if (status === 'LOCKED' && entry.isUnlocked) return false;
      if (gen !== 'ALL' && entry.generation.toLowerCase() !== gen.toLowerCase()) return false;
      if (attr !== 'ALL') {
        const tokens = entry.attribute.split(',').map((a) => a.trim().toLowerCase());
        if (!tokens.includes(attr.toLowerCase())) return false;
      }

      if (q) {
        const matchesName = entry.isUnlocked && entry.name.toLowerCase().includes(q);
        const matchesType = entry.type.toLowerCase().includes(q);
        const matchesAttr = entry.attribute.toLowerCase().includes(q);
        if (!matchesName && !matchesType && !matchesAttr) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case 'generation-desc': {
          const rankDiff = getGenerationRank(b.generation) - getGenerationRank(a.generation);
          if (rankDiff !== 0) return rankDiff;
          const genCmp = b.generation.localeCompare(a.generation, 'es', { sensitivity: 'base' });
          if (genCmp !== 0) return genCmp;
          return compareSpeciesId(a, b);
        }
        case 'name-asc': {
          if (a.isUnlocked !== b.isUnlocked) return a.isUnlocked ? -1 : 1;
          if (!a.isUnlocked && !b.isUnlocked) return compareByGenerationAsc(a, b);
          return a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }) || compareSpeciesId(a, b);
        }
        case 'name-desc': {
          if (a.isUnlocked !== b.isUnlocked) return a.isUnlocked ? -1 : 1;
          if (!a.isUnlocked && !b.isUnlocked) return compareByGenerationAsc(a, b);
          return b.name.localeCompare(a.name, 'es', { sensitivity: 'base' }) || compareSpeciesId(a, b);
        }
        case 'status-unlocked': {
          if (a.isUnlocked !== b.isUnlocked) return a.isUnlocked ? -1 : 1;
          return compareByGenerationAsc(a, b);
        }
        case 'status-locked': {
          if (a.isUnlocked !== b.isUnlocked) return a.isUnlocked ? 1 : -1;
          return compareByGenerationAsc(a, b);
        }
        case 'attribute-asc': {
          const attrCmp = a.attribute.localeCompare(b.attribute, 'es', { sensitivity: 'base' });
          return attrCmp !== 0 ? attrCmp : compareByGenerationAsc(a, b);
        }
        case 'generation-asc':
        default:
          return compareByGenerationAsc(a, b);
      }
    });
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredEntries().length / this.pageSize))
  );

  readonly paginatedEntries = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * this.pageSize;
    return this.filteredEntries().slice(start, start + this.pageSize);
  });

  ngOnInit(): void {
    this.encyclopediaService.loadEncyclopedia(true).subscribe();
  }

  onFilterChange(): void {
    this.currentPage.set(1);
    this.scrollGridToTop();
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.filterGeneration.set('ALL');
    this.filterAttribute.set('ALL');
    this.filterStatus.set('ALL');
    this.sortOption.set('generation-asc');
    this.currentPage.set(1);
    this.scrollGridToTop();
  }

  prevPage(): void {
    this.currentPage.update((p) => Math.max(1, p - 1));
    this.scrollGridToTop();
  }

  nextPage(): void {
    this.currentPage.update((p) => Math.min(this.totalPages(), p + 1));
    this.scrollGridToTop();
  }

  openDetail(entry: EncyclopediaEntry): void {
    if (!entry.isUnlocked) return;
    this.selectedEntry.set(entry);
  }

  openEvolutionDetail(evo: EncyclopediaEvolutionRef): void {
    if (!evo.isUnlocked) return;
    const target = this.encyclopediaService.entries().find((e) => e.speciesId === evo.speciesId);
    if (target && target.isUnlocked) {
      this.selectedEntry.set(target);
    }
  }

  closeDetail(): void {
    this.selectedEntry.set(null);
  }

  attributeBadgeClass(attribute: string): string {
    switch (attribute.trim().toLowerCase()) {
      case 'vaccine':
        return 'attr-vaccine';
      case 'virus':
        return 'attr-virus';
      case 'data':
        return 'attr-data';
      default:
        return 'attr-free';
    }
  }

  private scrollGridToTop(): void {
    this.gridScrollContainer?.nativeElement.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
