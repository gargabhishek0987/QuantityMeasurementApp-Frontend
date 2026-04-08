import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { UserRequest, AuthResponse } from '../models/api.models';

export interface User { username: string; }

const BASE = 'http://localhost:8080';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<User | null>(this.loadUser());
  user = this._user.asReadonly();

  constructor(private http: HttpClient, private router: Router) {}

  // ── Restore session from localStorage ──
  private loadUser(): User | null {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    return token && username ? { username } : null;
  }

  // ── Login: POST /auth/login ──
  login(username: string, password: string): Observable<any> {
    return this.http.post<any>(`${BASE}/auth/login`, { username, password }).pipe(
      tap((res) => {
        // Backend may return a token string or object — handle both
        const token = typeof res === 'string' ? res : res?.token ?? res?.accessToken ?? JSON.stringify(res);
        localStorage.setItem('token', token);
        localStorage.setItem('username', username);
        this._user.set({ username });
        this.router.navigate(['/dashboard']);
      }),
      catchError(err => throwError(() => err))
    );
  }

  // ── Signup: POST /auth/signup ──
  signup(username: string, password: string): Observable<any> {
    return this.http.post<any>(`${BASE}/auth/signup`, { username, password }).pipe(
      tap((res) => {
        const token = typeof res === 'string' ? res : res?.token ?? res?.accessToken ?? JSON.stringify(res);
        localStorage.setItem('token', token);
        localStorage.setItem('username', username);
        this._user.set({ username });
        this.router.navigate(['/dashboard']);
      }),
      catchError(err => throwError(() => err))
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    this._user.set(null);
    this.router.navigate(['/auth']);
  }

  isLoggedIn(): boolean {
    return this._user() !== null && !!localStorage.getItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}
