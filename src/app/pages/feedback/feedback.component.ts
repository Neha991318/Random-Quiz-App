import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-feedback',
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="wrap">
      <h2>Feedback</h2>
      <p class="muted">Tell us what you think about the quiz!</p>

      <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="form">
        <label>
          Name
          <input formControlName="name" placeholder="Jane Doe" />
          <span class="err" *ngIf="form.get('name')?.touched && form.get('name')?.invalid">
            Name is required (min 2 characters).
          </span>
        </label>

        <label>
          Email
          <input formControlName="email" placeholder="jane@example.com" />
          <span class="err" *ngIf="form.get('email')?.touched && form.get('email')?.invalid">
            Enter a valid email.
          </span>
        </label>

        <label>
          Message
          <textarea formControlName="message" rows="5" placeholder="Your feedback..."></textarea>
          <span class="err" *ngIf="form.get('message')?.touched && form.get('message')?.invalid">
            Message is required (min 10 characters).
          </span>
        </label>

        <label>
          Rating (1–5)
          <input type="number" formControlName="rating" min="1" max="5" />
          <span class="err" *ngIf="form.get('rating')?.touched && form.get('rating')?.invalid">
            Rating must be between 1 and 5.
          </span>
        </label>

        <button class="btn" [disabled]="form.invalid">Submit</button>
      </form>

      <div class="success" *ngIf="submitted">
        ✅ Thanks! Your feedback has been saved locally.
      </div>
    </section>
  `,
  styles: [`
    .wrap { max-width:720px; }
    .muted { opacity:.8; margin-bottom:.75rem; }
    .form { display:grid; gap:.9rem; }
    label { display:flex; flex-direction:column; gap:.35rem; }
    input, textarea { padding:.6rem .7rem; border-radius:.6rem; border:1px solid var(--border); background:transparent; color:inherit; }
    .err { color:#ef4444; font-size:.85rem; }
    .btn { align-self:start; background:#3b82f6; color:white; padding:.6rem 1rem; border:none; border-radius:.7rem; cursor:pointer; }
    .btn[disabled] { opacity:.5; cursor:not-allowed; }
    .success { margin-top:1rem; border:1px solid var(--border); padding:.8rem; border-radius:.6rem; background:var(--surface); }
  `]
})
export class FeedbackComponent {
  submitted = false;
  form!: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      message: ['', [Validators.required, Validators.minLength(10)]],
      rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    });
  }

  submit() {
    if (this.form.invalid) return;
    const payload = this.form.value;
    const key = 'quiz_feedback';
    const prev = JSON.parse(localStorage.getItem(key) || '[]');
    prev.push({ ...payload, at: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(prev));
    this.submitted = true;
    this.form.reset({ name: '', email: '', message: '', rating: 5 });
  }
}
