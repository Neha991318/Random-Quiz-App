import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { QuizService } from '../../services/quiz.service';
import { shuffle } from '../../shared/utils/shuffle';
import { TriviaQuestion } from '../../shared/types/trivia';

type QuizState = 'idle' | 'loading' | 'ready' | 'finished' | 'error';

@Component({
  standalone: true,
  selector: 'app-quiz',
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section>
      <h2>Random Quiz</h2>

      <form class="settings" [formGroup]="settings" (ngSubmit)="start()">
        <label>
          Number of questions
          <input type="number" formControlName="amount" min="3" max="20" />
        </label>

        <label class="select">
          Difficulty
          <select formControlName="difficulty" class="select-input">
            <option value="">Any</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </label>

        <button class="btn" [disabled]="state() === 'loading'">Start</button>
      </form>

      <p *ngIf="state() === 'loading'">Loading questions…</p>
      <p *ngIf="state() === 'error'">Could not load questions. Please try again.</p>

      <div *ngIf="state() === 'ready'; else finishedTpl" class="card" >
        <div class="meta">
          <span>Q {{ index() + 1 }} / {{ total() }}</span>
          <span class="pill">{{ difficulty() }}</span>
          <span class="pill alt">{{ category() }}</span>
        </div>

        <h3 class="question">{{ currentQuestion() }}</h3>

        <div class="options">
          <button
            *ngFor="let opt of options()"
            class="opt"
            [ngClass]="{ selected: selected() === opt }"
            (click)="select(opt)">
            {{ opt }}
          </button>
        </div>

        <div class="actions">
          <button class="btn outline" (click)="skip()">Skip</button>
          <button class="btn" [disabled]="!selected()" (click)="next()">Next</button>
        </div>
      </div>

      <ng-template #finishedTpl>
        <div *ngIf="state() === 'finished'" class="result">
          <h3>Your score: {{ score() }} / {{ total() }}</h3>
          <p *ngIf="score() === total()">Perfect! 🎯</p>
          <p *ngIf="score() >= half() && score() < total()">Nice job! 💪</p>
          <p *ngIf="score() < half()">You’ve got this — try again! 🔁</p>

          <button class="btn" (click)="restart()">Play Again</button>
        </div>
      </ng-template>
    </section>
  `,
  styles: [`
    h2 { margin-bottom: .5rem; }
    .settings { display:flex; gap:1rem; flex-wrap:wrap; align-items:end; margin:1rem 0 1.25rem; }
    label { display:flex; flex-direction:column; gap:.35rem; font-size:.95rem; }

    input, select { padding:.5rem .6rem; border-radius:.5rem; border:1px solid var(--border); background:transparent; color:inherit; }

    /* ---- Custom select (closed state) ---- */
    .select { position: relative; }
    .select-input {
      appearance: none;
      -webkit-appearance: none;
      -moz-appearance: none;
      padding-right: 2rem; /* space for arrow */
      line-height: 1.2;
    }
    .select-input:focus {
      outline: 2px solid #22c55e;
      outline-offset: 2px;
    }
    /* arrow */
    .select::after {
      content: "";
      position: absolute;
      right: .6rem;
      top: calc(50% + .3rem);
      transform: translateY(-50%);
      width: .55rem;
      height: .55rem;
      pointer-events: none;
      background: currentColor;
      opacity: .7;
      clip-path: polygon(100% 0, 0 0, 50% 60%);
    }
    /* keep height consistent */
    .settings input[type="number"],
    .settings select.select-input {
      min-height: 2.25rem;
    }
    /* ------------------------------------- */

    .btn { background:#22c55e; color:#000; border:none; padding:.6rem 1rem; border-radius:.7rem; cursor:pointer; }
    .btn[disabled] { opacity:.5; cursor:not-allowed; }
    .btn.outline { background:transparent; border:1px solid var(--border); color:inherit; }
    .card { border:1px solid var(--border); border-radius:1rem; padding:1rem; background:var(--surface); }
    .meta { display:flex; gap:.5rem; opacity:.8; margin-bottom:.5rem; flex-wrap:wrap; }
    .pill { font-size:.8rem; border:1px solid var(--border); padding:.2rem .5rem; border-radius:999px; }
    .pill.alt { opacity:.7; }
    .question { margin:.5rem 0 1rem; line-height:1.4; }
    .options { display:grid; gap:.6rem; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); margin-bottom:1rem; }
    .opt { text-align:left; background:transparent; border:1px solid var(--border); border-radius:.7rem; padding:.75rem; color:inherit; cursor:pointer; }
    .opt.selected { outline:2px solid #22c55e; }
    .actions { display:flex; gap:.6rem; }
    .result { text-align:center; border:1px solid var(--border); border-radius:1rem; padding:1.5rem; background:var(--surface); }
  `]
})
export class QuizComponent implements OnInit {
  state = signal<QuizState>('idle');

  settings: FormGroup<{
    amount: FormControl<number>;
    difficulty: FormControl<'' | 'easy' | 'medium' | 'hard'>;
  }>;

  private questions = signal<TriviaQuestion[]>([]);
  index = signal(0);
  selected = signal<string | null>(null);
  picks = signal<string[]>([]);

  total = computed(() => this.questions().length);
  current = computed(() => this.questions()[this.index()]);
  category = computed(() => this.current()?.category ?? '');
  difficulty = computed(() => this.current()?.difficulty ?? '');
  currentQuestion = computed(() =>
    this.current() ? this.quiz.decodeHtml(this.current()!.question) : ''
  );
  options = computed(() => {
    if (!this.current()) return [];
    const decoded = [
      this.quiz.decodeHtml(this.current()!.correct_answer),
      ...this.current()!.incorrect_answers.map(a => this.quiz.decodeHtml(a))
    ];
    return shuffle(decoded);
  });
  score = computed(() => this.picks().reduce((acc, pick, i) => {
    const q = this.questions()[i];
    if (!q) return acc;
    return acc + (this.quiz.decodeHtml(q.correct_answer) === pick ? 1 : 0);
  }, 0));

  constructor(private fb: FormBuilder, private quiz: QuizService) {
    this.settings = this.fb.group({
      amount: this.fb.control(5, { nonNullable: true, validators: [Validators.min(3), Validators.max(20), Validators.required] }),
      difficulty: this.fb.control<'' | 'easy' | 'medium' | 'hard'>('', { nonNullable: true })
    });
  }

  ngOnInit(): void {
    this.start();
  }

  half(): number {
    return Math.floor(this.total() / 2);
  }

  start() {
    if (this.settings.invalid) return;
    const amount = this.settings.value.amount ?? 5;
    const difficulty = (this.settings.value.difficulty || undefined) as 'easy'|'medium'|'hard'|undefined;

    this.state.set('loading');
    this.quiz.getQuestions(amount, difficulty, 'multiple').subscribe({
      next: (qs) => {
        this.questions.set(qs);
        this.index.set(0);
        this.picks.set([]);
        this.selected.set(null);
        this.state.set('ready');
      },
      error: () => this.state.set('error')
    });
  }

  select(opt: string) {
    this.selected.set(opt);
  }

  skip() {
    this.selected.set(null);
    this.picks.update(p => [...p, '']);
    this.advanceOrFinish();
  }

  next() {
    if (!this.selected()) return;
    this.picks.update(p => [...p, this.selected() as string]);
    this.selected.set(null);
    this.advanceOrFinish();
  }

  private advanceOrFinish() {
    const nextIndex = this.index() + 1;
    if (nextIndex >= this.total()) {
      this.state.set('finished');
    } else {
      this.index.set(nextIndex);
    }
  }

  restart() {
    this.state.set('idle');
    this.start();
  }
}
