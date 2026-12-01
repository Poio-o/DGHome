import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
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
  private readonly toast = inject(ToastService);

  readonly currentUser = this.authService.currentUser;
  readonly featuredDigimonSlots = Array.from({ length: 6 }, (_, index) => index);

  ngOnInit(): void {
    this.authService.getProfile().subscribe({
      error: () => this.toast.error('Perfil', 'No se pudo cargar la información de tu cuenta.'),
    });
  }
}
