import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="bg-slate-700 text-white sticky top-0 z-50 shadow-md">
      <div class="px-4 py-2 flex items-center justify-between gap-4">
        
        <!-- Navigation Tabs (Desktop & Mobile Scrollable) -->
        <nav class="flex-1 min-w-0 overflow-x-auto no-scrollbar flex items-center gap-1 -ml-2 px-2 md:-ml-0 md:px-0">
          <a routerLink="/dashboard" 
             routerLinkActive="bg-emerald-600" 
             class="flex items-center gap-2 px-3 py-2 md:px-4 rounded-lg text-sm font-medium hover:bg-slate-600 transition-colors whitespace-nowrap shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
            </svg>
            <span class="hidden sm:inline">Dashboard</span>
            <span class="sm:hidden">Dash</span>
          </a>
          
          <a routerLink="/masters/employee" 
             routerLinkActive="bg-emerald-600"
             class="flex items-center gap-2 px-3 py-2 md:px-4 rounded-lg text-sm font-medium hover:bg-slate-600 transition-colors whitespace-nowrap shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            Masters
          </a>
          
          <a routerLink="/transaction" 
             routerLinkActive="bg-emerald-600"
             class="flex items-center gap-2 px-3 py-2 md:px-4 rounded-lg text-sm font-medium hover:bg-slate-600 transition-colors whitespace-nowrap shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
            </svg>
            <span class="hidden sm:inline">Transaction</span>
            <span class="sm:hidden">Trans</span>
          </a>
          
          <a routerLink="/reports" 
             routerLinkActive="bg-emerald-600"
             class="flex items-center gap-2 px-3 py-2 md:px-4 rounded-lg text-sm font-medium hover:bg-slate-600 transition-colors whitespace-nowrap shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
            </svg>
            Reports
          </a>
        </nav>

        <!-- Right Side - Notifications & User -->
        <div class="flex items-center gap-2 md:gap-4 shrink-0">
          <!-- Notification Bell -->
          <button class="p-2 hover:bg-slate-600 rounded-full transition-colors relative">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
            </svg>
          </button>

          <!-- User Profile -->
          <div class="flex items-center gap-2 md:gap-3 relative">
            <div class="hidden md:block text-right">
              <div class="text-xs md:text-sm font-medium">{{ authService.getUserId() }} - {{ authService.getUserDisplayName() }}</div>
              <div class="text-[10px] md:text-xs text-slate-300">{{ authService.getUserRole() }}</div>
            </div>
            
            <button (click)="toggleDropdown()" class="flex items-center gap-1 focus:outline-none">
              <div class="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-sm font-semibold border-2 border-slate-600">
                {{ getUserInitials() }}
              </div>
            </button>
            
            <!-- Dropdown Menu -->
            @if (showDropdown()) {
              <div class="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50 animate-fade-in border border-gray-100">
                <!-- Mobile Only User Info in Dropdown -->
                <div class="md:hidden px-4 py-2 border-b border-gray-100 mb-2">
                  <div class="text-sm font-medium text-gray-800">{{ authService.getUserDisplayName() }}</div>
                  <div class="text-xs text-gray-500">{{ authService.getUserRole() }}</div>
                </div>
                
                <button (click)="logout()" 
                        class="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                  </svg>
                  Logout
                </button>
              </div>
            }
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class HeaderComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  showDropdown = signal(false);

  getUserInitials(): string {
    const name = this.authService.getUserDisplayName();
    if (!name) return 'U';
    const parts = name.split(' ');
    return parts.map(p => p[0]).join('').substring(0, 2).toUpperCase();
  }

  toggleDropdown(): void {
    this.showDropdown.update(v => !v);
  }

  logout(): void {
    this.showDropdown.set(false);
    this.authService.logout();
  }
}
