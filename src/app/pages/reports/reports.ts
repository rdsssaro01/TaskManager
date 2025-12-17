import { Component } from '@angular/core';

@Component({
    selector: 'app-reports',
    standalone: true,
    template: `
    <div class="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div class="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4">
        <svg class="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
        </svg>
      </div>
      <h1 class="text-2xl font-bold text-gray-800 mb-2">Reports</h1>
      <p class="text-gray-500 max-w-md">
        Reports module coming soon. This section will provide detailed analytics, 
        performance metrics, and exportable reports for your task management data.
      </p>
    </div>
  `
})
export class ReportsComponent { }
