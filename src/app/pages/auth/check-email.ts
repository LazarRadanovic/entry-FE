import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/errors';
import { TranslatePipe, translate } from '../../core/i18n/i18n';
import { LangSwitch } from '../../shared/lang-switch';
import { ToastService } from '../../shared/toast.service';

/** Shown after registration (and on login) until the user opens the link in the verification email. */
@Component({
  selector: 'app-check-email',
  imports: [TranslatePipe, LangSwitch],
  template: `
    <div class="center-page">
      <app-lang-switch class="corner-lang" />
      <div class="center-card text-center">
        <div class="big-icon" style="background:var(--primary-soft-strong);color:var(--primary)">✉️</div>
        <h1 style="font-size:1.4rem;margin-bottom:12px">{{ 'checkEmail.title' | t }}</h1>
        <p class="lead">{{ 'checkEmail.sentTo' | t }}<br /><strong>{{ auth.user()?.email }}</strong></p>
        <p class="lead">{{ 'checkEmail.body' | t }}</p>

        <div class="info-box">
          <strong>{{ 'checkEmail.noEmailTitle' | t }}</strong>
          {{ 'checkEmail.noEmailBody' | t }}
        </div>

        <button class="btn btn-primary" (click)="check()" [disabled]="checking()">
          {{ (checking() ? 'pending.checking' : 'checkEmail.done') | t }}
        </button>
        <br />
        <button class="btn btn-ghost" style="margin-top:12px" (click)="resend()" [disabled]="sending()">
          {{ (sending() ? 'checkEmail.sending' : 'checkEmail.resend') | t }}
        </button>
        <br />
        <button class="btn btn-ghost" style="margin-top:4px" (click)="auth.logout()">{{ 'common.signOut' | t }}</button>
      </div>
    </div>
  `,
  styles: `
    .info-box { background: var(--bg-soft); border-radius: 10px; padding: 16px; margin: 28px 0; text-align: left; font-size: 0.9rem; line-height: 1.5; }
    .info-box strong { display: block; margin-bottom: 4px; }
  `,
})
export class CheckEmailPage {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly checking = signal(false);
  protected readonly sending = signal(false);

  /** The link may have been opened on another device: ask the server. */
  protected check(): void {
    this.checking.set(true);
    this.auth.reloadMe().subscribe({
      next: (u) => {
        this.checking.set(false);
        if (u.emailVerified) {
          this.toast.success(translate('verifyEmail.done'));
          this.router.navigateByUrl(this.auth.homeUrl());
        } else {
          this.toast.info(translate('checkEmail.notYet'));
        }
      },
      error: (e) => {
        this.checking.set(false);
        this.toast.error(errorMessage(e, 'pending.failed'));
      },
    });
  }

  protected resend(): void {
    this.sending.set(true);
    this.auth.resendVerification().subscribe({
      next: () => {
        this.sending.set(false);
        this.toast.success(translate('checkEmail.resent'));
      },
      error: (e) => {
        this.sending.set(false);
        this.toast.error(errorMessage(e));
      },
    });
  }
}
