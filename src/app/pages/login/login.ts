import { Component, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [FormsModule],
    template: `
    <div class="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <!-- Background Image with Overlay -->
      <div class="absolute inset-0 bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100">
        <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23d4a574%22%20fill-opacity%3D%220.08%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50"></div>
      </div>

      <!-- Decorative Elements -->
      <div class="absolute top-20 left-20 w-32 h-32 bg-amber-200/30 rounded-full blur-2xl"></div>
      <div class="absolute bottom-32 right-32 w-48 h-48 bg-orange-200/30 rounded-full blur-3xl"></div>
      <div class="absolute top-1/3 left-1/4 w-24 h-24 border-2 border-amber-300/40 rounded-full"></div>

      <!-- Login Card -->
      <div class="relative z-10 w-full max-w-sm">
        <div class="glass rounded-2xl shadow-xl p-8 border border-white/50">
          <!-- Logo -->
          <div class="text-center mb-6">
            <div class="inline-flex items-center gap-2 mb-2">
              <div class="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                </svg>
              </div>
              <span class="text-xl font-bold text-gray-800">Hornworks</span>
            </div>
            <h1 class="text-lg font-medium text-amber-600">Welcome to Task Management</h1>
          </div>

          <!-- Login Form -->
          <form (ngSubmit)="onSubmit()" class="space-y-4">
            <!-- Username -->
            <div>
              <label class="form-label">User Name</label>
              <input 
                type="text" 
                [(ngModel)]="username" 
                name="username"
                class="form-input"
                placeholder="Enter username"
                [class.border-red-400]="showError() && !username"
                required
              />
            </div>

            <!-- Password -->
            <div>
              <label class="form-label">Password</label>
              <div class="relative">
                <input 
                  [type]="showPassword() ? 'text' : 'password'" 
                  [(ngModel)]="password" 
                  name="password"
                  class="form-input pr-10"
                  placeholder="Enter password"
                  [class.border-red-400]="showError() && !password"
                  required
                />
                <button 
                  type="button"
                  (click)="togglePassword()"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  @if (showPassword()) {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                    </svg>
                  } @else {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                    </svg>
                  }
                </button>
              </div>
            </div>

            <!-- Error Message -->
            @if (showError()) {
              <p class="text-sm text-red-500">Please enter valid credentials</p>
            }

            <!-- Remember Me & Captcha Icon -->
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                  <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                  </svg>
                </div>
              </div>
            </div>

            <!-- Login Button -->
            <button 
              type="submit" 
              [disabled]="isLoading()"
              class="w-full py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-lg font-medium hover:from-gray-700 hover:to-gray-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              @if (isLoading()) {
                <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Logging in...
              } @else {
                Login
              }
            </button>
          </form>
        </div>
      </div>

      <!-- Floating Chat Button -->
      <button class="fixed right-4 bottom-4 w-12 h-12 bg-blue-500 text-white rounded-full shadow-lg hover:bg-blue-600 transition-colors flex items-center justify-center">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
        </svg>
      </button>
    </div>
  `,
    styles: [`
    :host {
      display: block;
    }
  `]
})
export class LoginComponent {
    private router = inject(Router);
    private authService = inject(AuthService);

    username = '';
    password = '';

    showPassword = signal(false);
    showError = signal(false);
    isLoading = signal(false);

    togglePassword(): void {
        this.showPassword.update(v => !v);
    }

    async onSubmit(): Promise<void> {
        if (!this.username || !this.password) {
            this.showError.set(true);
            return;
        }

        this.showError.set(false);
        this.isLoading.set(true);

        try {
            const success = await this.authService.login({
                username: this.username,
                password: this.password
            });

            if (success) {
                this.router.navigate(['/dashboard']);
            } else {
                this.showError.set(true);
            }
        } catch {
            this.showError.set(true);
        } finally {
            this.isLoading.set(false);
        }
    }
}
