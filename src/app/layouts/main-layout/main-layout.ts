import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../../components/header/header';

@Component({
    selector: 'app-main-layout',
    standalone: true,
    imports: [RouterOutlet, HeaderComponent],
    template: `
    <div class="min-h-screen bg-slate-100 flex flex-col">
      <app-header />
      <main class="flex-1 p-4 md:p-6">
        <router-outlet />
      </main>
    </div>
  `,
    styles: [`
    :host {
      display: block;
      min-height: 100vh;
    }
  `]
})
export class MainLayoutComponent { }
