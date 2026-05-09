import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(
    !!localStorage.getItem('token')
  );
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor() {}

  login(username: string, password: string): Observable<boolean> {
    return new Observable((observer) => {
      setTimeout(() => {
        if (username && password) {
          localStorage.setItem('token', 'mock-token-' + Date.now());
          localStorage.setItem('user', username);
          this.isAuthenticatedSubject.next(true);
          observer.next(true);
        } else {
          observer.error('Invalid credentials');
        }
        observer.complete();
      }, 500);
    });
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.isAuthenticatedSubject.next(false);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  getUser(): string | null {
    return localStorage.getItem('user');
  }
}