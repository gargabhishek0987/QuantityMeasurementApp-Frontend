import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  message = signal<string>('');

  show(msg: string, duration = 2800) {
    this.message.set(msg);
    setTimeout(() => this.message.set(''), duration);
  }
}
