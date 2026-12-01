import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../shared/components/icon/icon';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, IconComponent],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css',
})
export class ForgotPassword {
  private readonly fb = inject(FormBuilder);

  readonly message = signal<string | null>(null);
  readonly recoveryForm = this.fb.group({
    identifier: ['', [Validators.required, Validators.minLength(3)]],
  });

  get identifier() {
    return this.recoveryForm.get('identifier');
  }

  sendRecoveryEmail(): void {
    this.message.set(null);
    if (this.recoveryForm.invalid) {
      this.recoveryForm.markAllAsTouched();
      return;
    }

    this.message.set('Password recovery is not available yet. Please contact support.');
  }
}
