import { Component } from '@angular/core';

@Component({
    selector: 'app-transaction',
    standalone: true,
    template: `
    <div class="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div class="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
        <svg class="w-10 h-10 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
        </svg>
      </div>
      <h1 class="text-2xl font-bold text-gray-800 mb-2">Transaction</h1>
      <p class="text-gray-500 max-w-md">
        Transaction module coming soon. This section will allow you to manage task transactions, 
        track progress, and handle workflow operations.
      </p>
    </div>
  `
})
export class TransactionComponent { }
