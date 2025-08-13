import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-home',
  imports: [CommonModule, RouterLink],
  template: `
    <section class="hero">
      <h1>Welcome to Random Quiz 🎉</h1>
      <p>Test your knowledge with fresh questions from Open Trivia DB. No sign‑in. No API keys.</p>
      <div class="cta">
        <a routerLink="/quiz" class="btn">Start Quiz</a>
        <a routerLink="/feedback" class="btn outline">Send Feedback</a>
      </div>
    </section>
  `,
  styles: [`
    .hero { text-align:center; padding:3rem 1rem; }
    h1 { font-size: clamp(1.8rem, 2.5vw, 2.4rem); margin-bottom:.5rem; }
    p { opacity:.85; max-width:48ch; margin:0 auto 1.25rem; }
    .cta { display:flex; gap:1rem; justify-content:center; flex-wrap:wrap; }
    .btn { background:#6366f1; color:white; padding:.75rem 1rem; border-radius:.7rem; text-decoration:none; display:inline-block; }
    .btn:hover { opacity:.9; }
    .btn.outline { background:transparent; border:1px solid currentColor; color:inherit; }
  `]
})
export class HomeComponent {}
