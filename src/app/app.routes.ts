import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { QuizComponent } from './pages/quiz/quiz.component';
import { FeedbackComponent } from './pages/feedback/feedback.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Home • Random Quiz' },
  { path: 'quiz', component: QuizComponent, title: 'Quiz • Random Quiz' },
  { path: 'feedback', component: FeedbackComponent, title: 'Feedback • Random Quiz' },
  { path: '**', redirectTo: '' }
];
