import { Routes } from '@angular/router';
import { adminGuard, checkEmailGuard, guestGuard, memberGuard, pendingGuard, subscriptionGuard } from './core/guards';
import { Shell } from './layout/shell';

/** `title` values are translation keys (see core/i18n/title-strategy.ts). */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'feed' },

  // ---- public / standalone pages ----
  {
    path: 'welcome',
    title: 'welcome.title',
    loadComponent: () => import('./pages/misc/welcome').then((m) => m.WelcomePage),
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    title: 'login.submit',
    loadComponent: () => import('./pages/auth/login').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    title: 'register.title',
    loadComponent: () => import('./pages/auth/register').then((m) => m.RegisterPage),
  },
  {
    path: 'forgot-password',
    canActivate: [guestGuard],
    title: 'forgot.title',
    loadComponent: () => import('./pages/auth/forgot-password').then((m) => m.ForgotPasswordPage),
  },
  {
    // opened from the email link; works logged in or out
    path: 'reset-password',
    title: 'reset.title',
    loadComponent: () => import('./pages/auth/reset-password').then((m) => m.ResetPasswordPage),
  },
  {
    path: 'check-email',
    canActivate: [checkEmailGuard],
    title: 'checkEmail.title',
    loadComponent: () => import('./pages/auth/check-email').then((m) => m.CheckEmailPage),
  },
  {
    // opened from the email link, possibly on another device where nobody is logged in
    path: 'verify-email',
    title: 'verifyEmail.title',
    loadComponent: () => import('./pages/auth/verify-email').then((m) => m.VerifyEmailPage),
  },
  {
    path: 'pending',
    canActivate: [pendingGuard],
    title: 'pending.title',
    loadComponent: () => import('./pages/auth/pending').then((m) => m.PendingPage),
  },

  // ---- app (approved members) ----
  {
    path: '',
    component: Shell,
    canActivate: [memberGuard],
    canActivateChild: [subscriptionGuard],
    children: [
      {
        path: 'feed',
        title: 'nav.feed',
        loadComponent: () => import('./pages/feed/feed').then((m) => m.FeedPage),
        children: [
          {
            path: ':postId',
            loadComponent: () => import('./pages/feed/post-sheet').then((m) => m.PostSheet),
          },
        ],
      },
      {
        path: 'new-post',
        title: 'create.title',
        loadComponent: () => import('./pages/feed/create-post').then((m) => m.CreatePostPage),
      },
      {
        path: 'chat',
        title: 'nav.chat',
        loadComponent: () => import('./pages/chat/chat').then((m) => m.ChatPage),
      },
      {
        path: 'polls',
        title: 'nav.polls',
        loadComponent: () => import('./pages/polls/polls').then((m) => m.PollsPage),
      },
      {
        path: 'announcements',
        title: 'nav.announcements',
        loadComponent: () => import('./pages/announcements/announcements').then((m) => m.AnnouncementsPage),
      },
      {
        path: 'lost-found',
        title: 'nav.lostFound',
        loadComponent: () => import('./pages/lost-found/lost-found').then((m) => m.LostFoundPage),
      },
      {
        path: 'fees',
        title: 'nav.fees',
        loadComponent: () => import('./pages/fees/fees').then((m) => m.FeesPage),
      },
      {
        path: 'craftsmen',
        title: 'nav.craftsmen',
        loadComponent: () => import('./pages/craftsmen/craftsmen').then((m) => m.CraftsmenPage),
      },
      {
        path: 'residents',
        title: 'nav.residents',
        loadComponent: () => import('./pages/residents/residents').then((m) => m.ResidentsPage),
      },
      {
        path: 'residents/:id',
        title: 'nav.residents',
        loadComponent: () => import('./pages/residents/resident-profile').then((m) => m.ResidentProfilePage),
      },
      {
        path: 'profile',
        title: 'nav.myProfile',
        loadComponent: () => import('./pages/profile/my-profile').then((m) => m.MyProfilePage),
      },
      {
        path: 'notifications',
        title: 'nav.notifications',
        loadComponent: () => import('./pages/notifications/notifications').then((m) => m.NotificationsPage),
      },
      {
        path: 'billing',
        canActivate: [adminGuard],
        title: 'nav.subscription',
        loadComponent: () => import('./pages/billing/billing').then((m) => m.BillingPage),
      },
      {
        path: 'admin',
        canActivate: [adminGuard],
        title: 'nav.admin',
        loadComponent: () => import('./pages/admin/admin-members').then((m) => m.AdminMembersPage),
      },
    ],
  },

  {
    path: '**',
    title: 'notFound.title',
    loadComponent: () => import('./pages/misc/not-found').then((m) => m.NotFoundPage),
  },
];
