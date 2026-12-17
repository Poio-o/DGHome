import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IconComponent } from '../shared/components/icon/icon';
import { AudioService } from '../core/services/audio.service';
import { ToastService } from '../core/services/toast.service';
import type { AudioPreferences } from '../core/models/audio.models';

export type SettingsTab = 'graphics' | 'input' | 'audio' | 'language';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [IconComponent, RouterLink],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings implements OnInit {
  readonly audioService = inject(AudioService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  readonly activeTab = signal<SettingsTab>('audio');

  readonly tabs: { id: SettingsTab; label: string }[] = [
    { id: 'graphics', label: 'Graphics' },
    { id: 'input', label: 'Input' },
    { id: 'audio', label: 'Audio' },
    { id: 'language', label: 'Language' },
  ];

  private savedSnapshot!: AudioPreferences;

  ngOnInit(): void {
    this.savedSnapshot = this.captureSnapshot();
  }

  selectTab(tab: SettingsTab): void {
    this.activeTab.set(tab);
  }

  toPercent(value: number): number {
    return Math.round(value * 100);
  }

  onVolumeInput(channel: 'master' | 'music' | 'sfx', event: Event): void {
    const input = event.target as HTMLInputElement;
    const normalized = Number(input.value) / 100;

    if (channel === 'master') {
      this.audioService.setMasterVolume(normalized);
    } else if (channel === 'music') {
      this.audioService.setMusicVolume(normalized);
    } else {
      this.audioService.setSfxVolume(normalized);
    }
  }

  isAudioMuted(channel: 'master' | 'music' | 'sfx'): boolean {
    if (channel === 'master') return this.audioService.isMasterMuted();
    if (channel === 'music') return this.audioService.isMasterMuted() || this.audioService.isMusicMuted();
    return this.audioService.isMasterMuted() || this.audioService.isSfxMuted();
  }

  toggleAudioMute(channel: 'master' | 'music' | 'sfx'): void {
    if (channel === 'master') {
      this.audioService.toggleMasterMute();
    } else if (channel === 'music') {
      this.audioService.toggleMusicMute();
    } else {
      this.audioService.toggleSfxMute();
    }
  }

  applySettings(): void {
    this.savedSnapshot = this.captureSnapshot();
    this.toastService.success('Ajustes guardados', 'Tu configuración de audio se ha aplicado correctamente.');
  }

  restoreDefaults(): void {
    this.audioService.resetPreferences();
    this.toastService.info('Valores por defecto', 'Se han restablecido los niveles de audio predeterminados.');
  }

  cancelSettings(): void {
    this.restoreSnapshot(this.savedSnapshot);
    this.router.navigate(['/home']);
  }

  private captureSnapshot(): AudioPreferences {
    return {
      masterVolume: this.audioService.masterVolume(),
      musicVolume: this.audioService.musicVolume(),
      sfxVolume: this.audioService.sfxVolume(),
      isMasterMuted: this.audioService.isMasterMuted(),
      isMusicMuted: this.audioService.isMusicMuted(),
      isSfxMuted: this.audioService.isSfxMuted(),
    };
  }

  private restoreSnapshot(prefs: AudioPreferences): void {
    this.audioService.setMasterVolume(prefs.masterVolume);
    this.audioService.setMusicVolume(prefs.musicVolume);
    this.audioService.setSfxVolume(prefs.sfxVolume);
    this.audioService.setMasterMuted(prefs.isMasterMuted);
    this.audioService.setMusicMuted(prefs.isMusicMuted);
    this.audioService.setSfxMuted(prefs.isSfxMuted);
  }
}
