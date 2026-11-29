import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/errors';
import { TranslatePipe } from '../../core/i18n/i18n';
import { LangSwitch } from '../../shared/lang-switch';

type State = 'working' | 'done' | 'failed';

/** Target of the link in the verification email: /verify-email?token=... */
@Component({
  selector: 'app-verify-email',
  imports: [TranslatePipe, LangSwitch, RouterLink],
  template: `
    <div class="center-page">
      <app-lang-switch class="corner-lang" />
      <div class="center-card text-center">
        @switch (state()) {
          @case ('working') {
            <div class="big-icon" style="background:var(--bg-soft)">⏳</div>
            <h1 style="font-size:1.4rem">{{ 'verifyEmail.working' | t }}</h1>
          }
          @case ('done') {
            <div class="big-icon" style="background:#dcfce7;color:var(--success)">✓</div>
            <h1 style="font-size:1.4rem;margin-bottom:12px">{{ 'verifyEmail.done' | t }}</h1>
            @if (auth.isLoggedIn()) {
              <button class="btn btn-primary" style="margin-top:16px" (click)="continue()">{{ 'verifyEmail.continue' | t }}</button>
            } @else {
              <p class="lead">{{ 'verifyEmail.signIn' | t }}</p>
              <a class="btn btn-primary" style="margin-top:16px" routerLink="/login">{{ 'login.submit' | t }}</a>
            }
          }
          @case ('failed') {
            <div class="big-icon" style="background:#fee2e2;color:var(--error)">!</div>
            <h1 style="font-size:1.4rem;margin-bottom:12px">{{ 'verifyEmail.failedTitle' | t }}</h1>
            <p class="lead">{{ error() }}</p>
            <p class="lead">{{ 'verifyEmail.failedHint' | t }}</p>
            <a class="btn btn-primary" style="margin-top:16px" [routerLink]="auth.isLoggedIn() ? '/check-email' : '/login'">
              {{ (auth.isLoggedIn() ? 'checkEmail.resend' : 'login.submit') | t }}
            </a>
          }
        }
      </div>
    </div>
  `,
})
export class VerifyEmailPage implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly state = signal<State>('working');
  protected readonly error = signal<string>('');

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.fail(null);
      return;
    }
    this.auth.verifyEmail(token).subscribe({
      next: () => {
        if (!this.auth.isLoggedIn()) {
          this.state.set('done');
          return;
        }
        // refresh our own user so the guards see emailVerified = true
        this.auth.reloadMe().subscribe({ next: () => this.state.set('done'), error: () => this.state.set('done') });
      },
      error: (e) => this.fail(e),
    });
  }

  protected continue(): void {
    this.router.navigateByUrl(this.auth.homeUrl());
  }

  private fail(e: unknown): void {
    this.error.set(errorMessage(e ?? null, 'error.INVALID_TOKEN'));
    this.state.set('failed');
  }
}
