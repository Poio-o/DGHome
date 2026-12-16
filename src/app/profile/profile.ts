import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { TradeService } from '../core/services/trade.service';
import { ToastService } from '../core/services/toast.service';
import { IconComponent } from '../shared/components/icon/icon';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, IconComponent, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  private readonly authService = inject(AuthService);
  readonly tradeService = inject(TradeService);
  private readonly toast = inject(ToastService);

  readonly currentUser = this.authService.currentUser;
  readonly featuredDigimonSlots = Array.from({ length: 6 }, (_, index) => index);
  readonly isEditInfoModalOpen = signal(false);
  readonly isEditBioModalOpen = signal(false);
  readonly isLogoutModalOpen = signal(false);
  readonly bioDraft = signal('');
  readonly isSavingBio = signal(false);

  ngOnInit(): void {
    this.authService.getProfile().subscribe({
      error: () => this.toast.error('Perfil', 'No se pudo cargar la información de tu cuenta.'),
    });
    this.tradeService.loadPendingTrades().subscribe();
  }

  openEditInfoModal(): void {
    this.isEditInfoModalOpen.set(true);
  }

  closeEditInfoModal(): void {
    this.isEditInfoModalOpen.set(false);
  }

  openEditBioModal(): void {
    this.bioDraft.set(this.currentUser()?.bio ?? '');
    this.closeEditInfoModal();
    this.isEditBioModalOpen.set(true);
  }

  closeEditBioModal(): void {
    if (!this.isSavingBio()) {
      this.isEditBioModalOpen.set(false);
    }
  }

  openLogoutModal(): void {
    this.isLogoutModalOpen.set(true);
  }

  closeLogoutModal(): void {
    this.isLogoutModalOpen.set(false);
  }

  confirmLogout(): void {
    this.isLogoutModalOpen.set(false);
    this.authService.logout();
  }

  onBioInput(event: Event): void {
    this.bioDraft.set((event.currentTarget as HTMLTextAreaElement).value);
  }

  saveBio(): void {
    if (this.isSavingBio()) return;

    this.isSavingBio.set(true);
    this.authService.updateProfileBio(this.bioDraft()).subscribe({
      next: () => {
        this.isSavingBio.set(false);
        this.isEditBioModalOpen.set(false);
        this.toast.success('Perfil', 'Tu biografía se ha actualizado.');
      },
      error: () => {
        this.isSavingBio.set(false);
        this.toast.error('Perfil', 'No se pudo actualizar tu biografía.');
      },
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isLogoutModalOpen()) {
      this.closeLogoutModal();
    } else if (this.isEditBioModalOpen()) {
      this.closeEditBioModal();
    } else {
      this.closeEditInfoModal();
    }
  }
}
