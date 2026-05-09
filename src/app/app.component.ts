import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-shell">
      <header class="site-header">
        <a class="brand" routerLink="/dashboard">
          <span class="brand-mark">
            <span></span>
          </span>
          <span class="brand-copy">
            <strong>TTD Logistics Pvt. Ltd</strong>
            <small>Employee Management System</small>
          </span>
        </a>

        <nav *ngIf="isAuthenticated">
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
          <a routerLink="/employees" routerLinkActive="active">Employees</a>
          <button type="button" (click)="logout()">Logout</button>
        </nav>
      </header>

      <main class="route-stage">
        <router-outlet></router-outlet>
      </main>

      <footer class="site-footer">
        <span>Employee Management System</span>
        <span>Modern workforce records</span>
      </footer>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
      }

      .app-shell {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
      }

      .site-header {
        position: sticky;
        top: 0;
        z-index: 20;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        min-height: 78px;
        margin: 14px auto 0;
        width: min(1240px, calc(100% - 44px));
        padding: 13px 18px;
        border: 1px solid rgba(20, 184, 166, 0.16);
        border-radius: 22px;
        background: var(--primary);
        box-shadow: 0 18px 44px rgba(15, 23, 42, 0.16);
        backdrop-filter: blur(24px);
      }

      .brand {
        display: flex;
        align-items: center;
        min-width: 0;
        gap: 14px;
        color: #FFFFFF;
        text-decoration: none;
      }

      .brand-mark {
        width: 54px;
        height: 54px;
        display: grid;
        flex: 0 0 auto;
        place-items: center;
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 18px;
        background: linear-gradient(135deg, rgba(20, 184, 166, 0.95), rgba(20, 184, 166, 0.7));
        box-shadow: 0 16px 38px rgba(20, 184, 166, 0.26);
      }

      .brand-mark span {
        width: 24px;
        height: 24px;
        border-radius: 9px;
        border: 2px solid rgba(255, 255, 255, 0.88);
        box-shadow: inset 8px -8px 0 rgba(255, 255, 255, 0.22);
      }

      .brand-copy {
        display: grid;
        gap: 3px;
        min-width: 0;
      }

      .brand-copy strong {
        color: #FFFFFF;
        font-size: 19px;
        font-weight: 950;
        line-height: 1.1;
        letter-spacing: 0;
      }

      .brand-copy small {
        color: rgba(204, 251, 241, 0.78);
        font-size: 12px;
        font-weight: 750;
        line-height: 1.2;
        letter-spacing: 0;
      }

      nav {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 18px;
        background: rgba(255, 255, 255, 0.06);
      }

      nav a,
      nav button {
        position: relative;
        height: 42px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0 16px;
        border: 0;
        border-radius: 14px;
        color: rgba(255, 255, 255, 0.72);
        background: transparent;
        font: inherit;
        font-size: 14px;
        font-weight: 850;
        text-decoration: none;
        cursor: pointer;
        transition: color 0.25s var(--ease), background 0.25s var(--ease), transform 0.25s var(--ease);
      }

      nav a::before,
      nav button::before {
        content: '';
        position: absolute;
        left: 14px;
        right: 14px;
        bottom: 8px;
        height: 2px;
        border-radius: 999px;
        background: var(--accent);
        transform: scaleX(0);
        transform-origin: center;
        transition: transform 0.25s var(--ease);
      }

      nav a:hover,
      nav button:hover,
      nav a.active {
        color: var(--primary);
        background: var(--accent);
        transform: translateY(-1px);
      }

      nav a:hover::before,
      nav button:hover::before,
      nav a.active::before {
        transform: scaleX(1);
      }

      .route-stage {
        flex: 1;
        animation: slideFade 0.42s var(--ease) both;
      }

      .site-footer {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        width: min(1240px, calc(100% - 44px));
        margin: 0 auto;
        padding: 24px 0 30px;
        color: var(--muted);
        font-size: 13px;
        font-weight: 750;
      }

      @media (max-width: 760px) {
        .site-header,
        .site-footer {
          width: min(100% - 24px, 1240px);
        }

        .site-header {
          align-items: flex-start;
          flex-direction: column;
        }

        nav {
          width: 100%;
          flex-wrap: wrap;
        }

        nav a,
        nav button {
          flex: 1;
        }
      }
    `
  ]
})
export class AppComponent {
  title = 'employee-management-system';

  constructor(private authService: AuthService, private router: Router) {}

  get isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
