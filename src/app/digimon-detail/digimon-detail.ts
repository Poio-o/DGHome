import {Component, DestroyRef, ElementRef, OnInit, computed, effect, inject, signal, viewChild, viewChildren} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IconComponent } from '../shared/components/icon/icon';
import { DigimonService } from '../core/services/digimon.service';
import { ToastService } from '../core/services/toast.service';
import { AudioService } from '../core/services/audio.service';
import type {EvolutionBranchOption, EvolutionDirection, PlayerDigimon} from '../core/models/digimon.models';

type DetailTab = 'stats' | 'evolution';

interface RequirementDisplayRow {
  label: string;
  text: string;
  met: boolean;
}

export interface EvoConnectorLine {
  key: string;
  direction: EvolutionDirection;
  pathId: number;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  canEvolve: boolean;
}

@Component({
  selector: 'app-digimon-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, IconComponent],
  templateUrl: './digimon-detail.html',
  styleUrl: './digimon-detail.css',
})
export class DigimonDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly digimonService = inject(DigimonService);
  private readonly toastService = inject(ToastService);
  private readonly audioService = inject(AudioService);

  readonly treeCanvas = viewChild<ElementRef<HTMLElement>>('treeCanvas');
  readonly treeScroll = viewChild<ElementRef<HTMLElement>>('treeScroll');
  readonly baseSlot = viewChild<ElementRef<HTMLElement>>('baseSlot');
  readonly deEvoSlots = viewChildren<ElementRef<HTMLElement>>('deEvoSlot');
  readonly evoSlots = viewChildren<ElementRef<HTMLElement>>('evoSlot');

  readonly activeTab = signal<DetailTab>('stats');
  readonly digimonId = signal<string>('');

  readonly evolutions = signal<EvolutionBranchOption[]>([]);
  readonly deEvolutions = signal<EvolutionBranchOption[]>([]);
  readonly isLoadingTree = signal(false);
  readonly isEvolving = signal(false);

  // null si es el digimon actual
  readonly selectedBranch = signal<EvolutionBranchOption | null>(null);

  readonly connectorLines = signal<EvoConnectorLine[]>([]);
  readonly canvasSize = signal<{ width: number; height: number }>({ width: 420, height: 320 });

  private resizeObserver: ResizeObserver | null = null;
  private rafId: number | null = null;
  private centerCurrentNodeOnLoad = false;

  readonly digimon = computed<PlayerDigimon | null>(() => {
    const id = this.digimonId();
    const list = this.digimonService.myDigimons();
    return list.find((d) => d.id === id) ?? null;
  });

  readonly currentCombatStats = computed(() => {
    const d = this.digimon();
    if (!d) return null;
    return {
      hp: d.baseHp,
      sp: d.baseSp,
      atk: d.level * (d.baseAtk + d.npAtk) + d.bonusAtk,
      def: d.level * (d.baseDef + d.npDef) + d.bonusDef,
      int: d.level * (d.baseInt + d.npInt) + d.bonusInt,
      spi: d.level * (d.baseSpi + d.npSpi) + d.bonusSpi,
      spd: d.level * (d.baseSpd + d.npSpd) + d.bonusSpd,
    };
  });

  readonly requirementRows = computed<RequirementDisplayRow[]>(() => {
    const branch = this.selectedBranch();
    const base = this.digimon();
    if (!branch || !base) return [];

    if (branch.direction === 'de-evolve') {
      return [
        {
          label: 'Digipedia',
          text: branch.isUnlocked ? 'Especie registrada' : 'Debes ver esta especie antes',
          met: branch.isUnlocked,
        },
      ];
    }

    const r = branch.requirements;
    const rows: RequirementDisplayRow[] = [];

    const totalHp = base.level * (base.baseHp + base.npHp) + base.bonusHp;
    const totalSp = base.level * (base.baseSp + base.npSp) + base.bonusSp;
    const totalAtk = base.level * (base.baseAtk + base.npAtk) + base.bonusAtk;
    const totalDef = base.level * (base.baseDef + base.npDef) + base.bonusDef;
    const totalInt = base.level * (base.baseInt + base.npInt) + base.bonusInt;
    const totalSpi = base.level * (base.baseSpi + base.npSpi) + base.bonusSpi;
    const totalSpd = base.level * (base.baseSpd + base.npSpd) + base.bonusSpd;

    const checks: Array<{ label: string; cur: number; req: number }> = [
      { label: 'Nivel', cur: base.level, req: r.minLevel },
      { label: 'Amistad', cur: base.friendship, req: r.minFriendship },
      { label: 'HP', cur: totalHp, req: r.minHp },
      { label: 'SP', cur: totalSp, req: r.minSp },
      { label: 'ATQ', cur: totalAtk, req: r.minAtk },
      { label: 'DEF', cur: totalDef, req: r.minDef },
      { label: 'INT', cur: totalInt, req: r.minInt },
      { label: 'ESP', cur: totalSpi, req: r.minSpi },
      { label: 'VEL', cur: totalSpd, req: r.minSpd },
    ];

    for (const c of checks) {
      if (c.req > 0) {
        rows.push({
          label: c.label,
          text: `${c.label}: ${c.cur} / ${c.req}`,
          met: c.cur >= c.req,
        });
      }
    }

    if (r.requiredItemId) {
      const missingItem = branch.missing.some((m) => m.field === 'item');
      rows.push({
        label: 'Objeto',
        text: `Objeto: ${r.requiredItemId}`,
        met: !missingItem,
      });
    }

    return rows;
  });

  constructor() {
    effect(() => {
      const tab = this.activeTab();
      const canvas = this.treeCanvas();
      const scroll = this.treeScroll();
      const isLoading = this.isLoadingTree();
      this.baseSlot();
      this.deEvoSlots();
      this.evoSlots();
      this.deEvolutions();
      this.evolutions();

      if (tab !== 'evolution' || !canvas || !scroll || isLoading) {
        this.disconnectResizeObserver();
        this.connectorLines.set([]);
        return;
      }

      this.observeCanvasResize(canvas.nativeElement);
      this.scheduleConnectorUpdate();
    });

    this.destroyRef.onDestroy(() => {
      this.disconnectResizeObserver();
      if (this.rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
        cancelAnimationFrame(this.rafId);
      }
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.digimonId.set(id);

    this.digimonService.loadMyDigimons().subscribe(() => {
      const target = this.digimon();
      if (target) {
        this.digimonService.selectedDigimon.set(target);
        this.loadEvolutionTree(target.id);
      } else {
        this.router.navigate(['/404']);
      }
    });
  }

  setTab(tab: DetailTab): void {
    this.activeTab.set(tab);
    if (tab === 'evolution' && this.digimon()) {
      this.loadEvolutionTree(this.digimon()!.id);
    }
  }

  selectBaseDigimon(): void {
    this.selectedBranch.set(null);
  }

  selectBranch(branch: EvolutionBranchOption): void {
    this.selectedBranch.set(branch);
  }

  loadEvolutionTree(digimonId: string): void {
    this.centerCurrentNodeOnLoad = true;
    this.isLoadingTree.set(true);
    this.digimonService.getEvolutions(digimonId).subscribe({
      next: (res) => {
        this.evolutions.set(res.evolutions);
        this.deEvolutions.set(res.deEvolutions);
        this.isLoadingTree.set(false);
        this.scheduleConnectorUpdate();
      },
      error: () => {
        this.evolutions.set([]);
        this.deEvolutions.set([]);
        this.isLoadingTree.set(false);
      },
    });
  }

  executeEvolution(): void {
    const base = this.digimon();
    const branch = this.selectedBranch();
    if (!base || base.isWalking || !branch || !branch.canEvolve || this.isEvolving()) return;

    this.isEvolving.set(true);
    this.digimonService
      .evolveDigimon(base.id, branch.toSpeciesId, branch.direction)
      .subscribe({
        next: (res) => {
          this.isEvolving.set(false);
          this.audioService.playSfx('evolution');
          this.toastService.success('¡Transformación completada!', res.message);
          this.selectedBranch.set(null);
          this.loadEvolutionTree(base.id);
        },
        error: (err) => {
          this.isEvolving.set(false);
          this.audioService.playSfx('error');
          const msg = err?.error?.message || 'No se cumplen los requisitos.';
          this.toastService.error('No se pudo evolucionar', msg);
        },
      });
  }

  goBack(): void {
    this.router.navigate(['/digimon']);
  }

  private observeCanvasResize(el: HTMLElement): void {
    if (typeof ResizeObserver === 'undefined') return;
    this.disconnectResizeObserver();
    this.resizeObserver = new ResizeObserver(() => this.scheduleConnectorUpdate());
    this.resizeObserver.observe(el);
  }

  private disconnectResizeObserver(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  }

  private scheduleConnectorUpdate(): void {
    if (typeof requestAnimationFrame === 'undefined') return;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      if (this.centerCurrentNodeOnLoad) {
        this.centerCurrentNodeOnLoad = false;
        this.centerCurrentNodeInTree();
      }
      this.computeConnectors();
    });
  }

  private centerCurrentNodeInTree(): void {
    const scrollEl = this.treeScroll()?.nativeElement;
    const baseEl = this.baseSlot()?.nativeElement;
    if (!scrollEl || !baseEl) return;

    const scrollRect = scrollEl.getBoundingClientRect();
    const baseRect = baseEl.getBoundingClientRect();
    const baseCenter = baseRect.top - scrollRect.top + scrollEl.scrollTop + baseRect.height / 2;
    const centeredScrollTop = baseCenter - scrollEl.clientHeight / 2;
    scrollEl.scrollTop = Math.max(0, Math.min(centeredScrollTop, scrollEl.scrollHeight - scrollEl.clientHeight));
  }

  private computeConnectors(): void {
    const canvasEl = this.treeCanvas()?.nativeElement;
    const baseEl = this.baseSlot()?.nativeElement;
    if (!canvasEl || !baseEl) return;

    const canvasRect = canvasEl.getBoundingClientRect();
    if (canvasRect.width === 0 || canvasRect.height === 0) return;

    const baseRect = baseEl.getBoundingClientRect();
    const baseLeftX = baseRect.left - canvasRect.left;
    const baseRightX = baseRect.right - canvasRect.left;
    const baseCenterY = baseRect.top + baseRect.height / 2 - canvasRect.top;

    const lines: EvoConnectorLine[] = [];

    const deList = this.deEvolutions();
    const deEls = this.deEvoSlots();
    deEls.forEach((ref, idx) => {
      const branch = deList[idx];
      if (!branch) return;
      const r = ref.nativeElement.getBoundingClientRect();
      const x1 = r.right - canvasRect.left;
      const y1 = r.top + r.height / 2 - canvasRect.top;
      const x2 = baseLeftX;
      const y2 = baseCenterY;
      lines.push({
        key: `de-${branch.pathId}`,
        direction: 'de-evolve',
        pathId: branch.pathId,
        d: this.buildCurvePath(x1, y1, x2, y2),
        x1,
        y1,
        x2,
        y2,
        canEvolve: branch.canEvolve,
      });
    });

    const evoList = this.evolutions();
    const evoEls = this.evoSlots();
    evoEls.forEach((ref, idx) => {
      const branch = evoList[idx];
      if (!branch) return;
      const r = ref.nativeElement.getBoundingClientRect();
      const x1 = baseRightX;
      const y1 = baseCenterY;
      const x2 = r.left - canvasRect.left;
      const y2 = r.top + r.height / 2 - canvasRect.top;
      lines.push({
        key: `evo-${branch.pathId}`,
        direction: 'evolve',
        pathId: branch.pathId,
        d: this.buildCurvePath(x1, y1, x2, y2),
        x1,
        y1,
        x2,
        y2,
        canEvolve: branch.canEvolve,
      });
    });

    this.canvasSize.set({
      width: Math.round(canvasRect.width),
      height: Math.round(canvasRect.height),
    });
    this.connectorLines.set(lines);
  }

  private buildCurvePath(x1: number, y1: number, x2: number, y2: number): string {
    const mx = (x1 + x2) / 2;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${mx.toFixed(1)} ${y1.toFixed(1)}, ${mx.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
}
