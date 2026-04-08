import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast" *ngIf="toastService.message()">
      {{ toastService.message() }}
    </div>
  `
})
export class ToastComponent {
  constructor(public toastService: ToastService) {}
}
