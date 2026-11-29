import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errorCode, errorMessage } from '../../core/errors';
import { TranslatePipe, translate } from '../../core/i18n/i18n';
import { LangSwitch } from '../../shared/lang-switch';
import { ToastService } from '../../shared/toast.service';

/** Target of the link in the password-reset email: /reset-password?token=... */
@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, LangSwitch],
  template: `
    <div class="center-page">
      <app-lang-switch class="corner-lang" />
      <div class="center-card">
        <div class="logo">
          <div class="logo-icon">E</div>
          <h1>{{ 'reset.title' | t }}</h1>
          <p class="subtitle">{{ 'reset.subtitle' | t }}</p>
        </div>

        @if (!token) {
          <div class="form-error" role="alert">{{ 'error.INVALID_TOKEN' | t }}</div>
          <div class="links"><a routerLink="/forgot-password">{{ 'reset.newLink' | t }}</a></div>
        } @else {
          @if (error()) {
            <div class="form-error" role="alert">{{ error() }}</div>
            @if (tokenInvalid()) {
              <div class="links"><a routerLink="/forgot-password">{{ 'reset.newLink' | t }}</a></div>
            }
          }
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="form-group">
              <label for="password">{{ 'reset.password' | t }}</label>
              <input type="password" id="password" formControlName="password" [placeholder]="'register.passwordHint' | t"
                     autocomplete="new-password" />
            </div>
            <div class="form-group">
              <label for="confirm">{{ 'reset.confirm' | t }}</label>
              <input type="password" id="confirm" formControlName="confirm" placeholder="••••••••"
                     autocomplete="new-password" />
            </div>
            <button type="submit" class="btn btn-primary btn-block" [disabled]="loading()">
              {{ (loading() ? 'common.saving' : 'reset.submit') | t }}
            </button>
          </form>
        }

        <div class="links"><a routerLink="/login">{{ 'forgot.back' | t }}</a></div>
      </div>
    </div>
  `,
})
export class ResetPasswordPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly token = inject(ActivatedRoute).snapshot.queryParamMap.get('token');

  protected readonly form = inject(FormBuilder).nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(100)]],
    confirm: ['', Validators.required],
  });
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly tokenInvalid = signal(false);

  protected submit(): void {
    const { password, confirm } = this.form.getRawValue();
    if (this.form.controls.password.invalid) {
      this.error.set(translate('register.passwordShort'));
      return;
    }
    if (password !== confirm) {
      this.error.set(translate('reset.mismatch'));
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.auth.resetPassword(this.token!, password).subscribe({
      next: () => {
        // every session was ended on the server, including this browser's
        this.auth.clear();
        this.toast.success(translate('reset.done'));
        this.router.navigateByUrl('/login');
      },
      error: (e) => {
        this.loading.set(false);
        this.tokenInvalid.set(errorCode(e) === 'INVALID_TOKEN');
        this.error.set(errorMessage(e));
      },
    });
  }
}
