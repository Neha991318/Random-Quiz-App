import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { VERSION } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="nav">
      <div class="brand">🎯 Random Quiz</div>
      <nav class="links">
        <a routerLink="" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
        <a routerLink="quiz" routerLinkActive="active">Quiz</a>
        <a routerLink="feedback" routerLinkActive="active">Feedback</a>
      </nav>
      <button class="theme" (click)="toggleTheme()">{{ theme() === 'light' ? '🌙' : '☀️' }}</button>
    </header>

    <main class="container">
      <router-outlet />
    </main>

    <footer class="footer">
      <span>Built with Angular {{ ngVersion }}</span>
      <a href="https://opentdb.com/" target="_blank" rel="noopener">Open Trivia DB</a>
    </footer>
  `,
  styles: [`
    :host { display:block; min-height:100dvh; background:var(--bg); color:var(--fg); }
    .nav { position:sticky; top:0; z-index:10; display:flex; gap:1rem; align-items:center; justify-content:space-between; padding:1rem 1.25rem; backdrop-filter:saturate(180%) blur(8px); background:var(--surface); border-bottom:1px solid var(--border); }
    .brand { font-weight:700; letter-spacing:.3px; }
    .links { display:flex; gap:1rem; }
    .links a { text-decoration:none; color:var(--fg); opacity:.8; }
    .links a.active, .links a:hover { opacity:1; }
    .theme { border:1px solid var(--border); background:transparent; color:var(--fg); padding:.4rem .6rem; border-radius:.6rem; cursor:pointer; }
    .container { max-width:920px; margin-inline:auto; padding:1.5rem; }
    .footer { margin-top:3rem; padding:1.25rem; border-top:1px solid var(--border); display:flex; gap:1rem; align-items:center; justify-content:space-between; color:var(--muted); }
    :host { --bg:#0b0d10; --fg:#e9edf1; --surface:rgba(255,255,255,0.04); --border:#2a2f36; --muted:#a6b0bf; }
    :host(.light) { --bg:#f7f9fc; --fg:#0e1522; --surface:rgba(255,255,255,0.8); --border:#e0e6ef; --muted:#4b5a72; }
  `]
})
export class AppComponent {
  ngVersion = VERSION.full;
  theme = signal<'light' | 'dark'>('dark');

  constructor() {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') this.theme.set(saved);
    this.applyTheme();
  }

  toggleTheme() {
    this.theme.set(this.theme() === 'light' ? 'dark' : 'light');
    localStorage.setItem('theme', this.theme());
    this.applyTheme();
  }

  private applyTheme() {
    const host = document.querySelector('app-root');
    if (!host) return;
    host.classList.toggle('light', this.theme() === 'light');
  }
}
