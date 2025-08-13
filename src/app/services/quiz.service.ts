import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { TriviaResponse, TriviaQuestion } from '../shared/types/trivia';

@Injectable({ providedIn: 'root' })
export class QuizService {
  private base = 'https://opentdb.com/api.php';

  constructor(private http: HttpClient) {}

  getQuestions(amount = 5, difficulty?: 'easy' | 'medium' | 'hard', type: 'multiple' | 'boolean' = 'multiple'): Observable<TriviaQuestion[]> {
    let params = new HttpParams().set('amount', amount).set('type', type);
    if (difficulty) params = params.set('difficulty', difficulty);

    return this.http.get<TriviaResponse>(this.base, { params }).pipe(
      map((res) => res.results ?? [])
    );
  }

  /** Utility: OpenTDB returns many HTML entities; decode on client */
  decodeHtml(s: string): string {
    const txt = document.createElement('textarea');
    txt.innerHTML = s;
    return txt.value;
  }
}
