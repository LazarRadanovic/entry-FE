import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/errors';
import { TranslatePipe, translate } from '../../core/i18n/i18n';
import { LangSwitch } from '../../shared/lang-switch';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, LangSwitch],
  template: `
    <div class="center-page">
      <app-lang-switch class="corner-lang" />
      <div class="center-card">
        <div class="logo">
          <div class="logo-icon">E</div>
          <h1>{{ 'forgot.title' | t }}</h1>
          <p class="subtitle">{{ 'forgot.subtitle' | t }}</p>
        </div>

        @if (sent()) {
          <div class="sent" role="status">{{ 'forgot.sent' | t }}</div>
        } @else {
          @if (error()) {
            <div class="form-error" role="alert">{{ error() }}</div>
          }
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="form-group">
              <label for="email">{{ 'login.email' | t }}</label>
              <input type="email" id="email" formControlName="email" placeholder="you@example.com" autocomplete="email" />
            </div>
            <button type="submit" class="btn btn-primary btn-block" [disabled]="loading()">
              {{ (loading() ? 'forgot.sending' : 'forgot.submit') | t }}
            </button>
          </form>
        }

        <div class="links"><a routerLink="/login">{{ 'forgot.back' | t }}</a></div>
      </div>
    </div>
  `,
  styles: `
    .sent { background: var(--bg-soft); border-radius: 10px; padding: 16px; line-height: 1.5; font-size: 0.95rem; }
  `,
})
export class ForgotPasswordPage {
  private readonly auth = inject(AuthService);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });
  protected readonly loading = signal(false);
  protected readonly sent = signal(false);
  protected readonly error = signal<string | null>(null);

  protected submit(): void {
    if (this.form.invalid) {
      this.error.set(translate('forgot.invalidEmail'));
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.auth.forgotPassword(this.form.getRawValue().email).subscribe({
      next: () => this.sent.set(true),
      error: (e) => {
        this.loading.set(false);
        this.error.set(errorMessage(e));
      },
    });
  }
}
