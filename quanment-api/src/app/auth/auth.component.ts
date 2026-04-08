import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../shared/toast/toast.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css'
})
export class AuthComponent {
  activeTab = signal<'login' | 'signup'>('login');
  showLoginPass = false;
  showSignupPass = false;
  isLoading = signal(false);

  login = { username: '', password: '' };
  signup = { username: '', password: '', confirmPassword: '' };

  constructor(private auth: AuthService, private toast: ToastService) {}

  switchTab(tab: 'login' | 'signup') {
    this.activeTab.set(tab);
  }

  doLogin() {
    const { username, password } = this.login;
    if (!username || !password) {
      this.toast.show('⚠️ Please fill in all fields');
      return;
    }
    this.isLoading.set(true);
    this.auth.login(username, password).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.toast.show('👋 Welcome back, ' + username + '!');
      },
      error: (err) => {
        this.isLoading.set(false);
        const msg = err?.error?.message || err?.error || 'Login failed. Check credentials.';
        this.toast.show('❌ ' + msg);
      }
    });
  }

  doSignup() {
    const { username, password, confirmPassword } = this.signup;
    if (!username || !password) {
      this.toast.show('⚠️ Please fill all fields');
      return;
    }
    if (password !== confirmPassword) {
      this.toast.show('⚠️ Passwords do not match');
      return;
    }
    this.isLoading.set(true);
    this.auth.signup(username, password).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.toast.show('🎉 Account created! Welcome, ' + username);
      },
      error: (err) => {
        this.isLoading.set(false);
        const msg = err?.error?.message || err?.error || 'Signup failed. Try again.';
        this.toast.show('❌ ' + msg);
      }
    });
  }
}
