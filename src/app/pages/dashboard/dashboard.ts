import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../services/dashboard.service';
import { PieChartComponent } from '../../components/charts/pie-chart';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, PieChartComponent],
  template: `
    <div class="space-y-6">
      
      <!-- Dashboard Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl md:text-2xl font-bold text-gray-800">Dashboard</h1>
          <p class="text-gray-500 text-sm">Real-time Task Updates & Performance Insights</p>
        </div>
        
        <!-- Filter Controls -->
        <div class="flex flex-wrap items-center gap-2 md:gap-3 bg-white p-2 rounded-lg shadow-sm w-full md:w-auto">
          <!-- Overall/Escalation Toggle -->
          <div class="flex bg-gray-100 rounded-lg p-1">
            <button 
              (click)="viewMode.set('overall')"
              [class]="viewMode() === 'overall' ? 'bg-white shadow text-gray-800' : 'text-gray-500 hover:text-gray-700'"
              class="px-3 md:px-4 py-1.5 rounded-md text-xs md:text-sm font-medium transition-all">
              Overall
            </button>
            <button 
              (click)="viewMode.set('escalation')"
              [class]="viewMode() === 'escalation' ? 'bg-white shadow text-gray-800' : 'text-gray-500 hover:text-gray-700'"
              class="px-3 md:px-4 py-1.5 rounded-md text-xs md:text-sm font-medium transition-all">
              Escalation
            </button>
          </div>
          
          <!-- Dropdowns -->
          <select class="form-select bg-gray-50 border-none text-sm font-medium text-gray-700 focus:ring-0 rounded-md py-1.5 pl-3 pr-8 w-28 md:w-auto">
            <option>All Branch</option>
            <option>Coimbatore</option>
            <option>Chennai</option>
          </select>
          
          <select class="form-select bg-gray-50 border-none text-sm font-medium text-gray-700 focus:ring-0 rounded-md py-1.5 pl-3 pr-8 w-32 md:w-auto">
            <option>All Department</option>
            <option>IT Team</option>
            <option>Sales</option>
          </select>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
        <!-- Completed (Green) -->
        <div class="card bg-gradient-to-br from-emerald-50 to-white border-l-4 border-l-emerald-500 relative overflow-hidden group hover:shadow-md transition-shadow">
          <div class="relative z-10">
            <div class="text-gray-500 text-xs md:text-sm font-medium mb-1">Completed</div>
            <div class="text-2xl md:text-3xl font-bold text-emerald-700">{{ stats().completed }}</div>
          </div>
          <div class="absolute right-0 top-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg class="w-12 h-12 md:w-16 md:h-16 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
            </svg>
          </div>
        </div>

        <!-- On-Hold (Amber) -->
        <div class="card bg-gradient-to-br from-amber-50 to-white border-l-4 border-l-amber-500 relative overflow-hidden group hover:shadow-md transition-shadow">
          <div class="relative z-10">
            <div class="text-gray-500 text-xs md:text-sm font-medium mb-1">On-Hold</div>
            <div class="text-2xl md:text-3xl font-bold text-amber-700">{{ stats().onHold }}</div>
          </div>
          <div class="absolute right-0 top-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg class="w-12 h-12 md:w-16 md:h-16 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
            </svg>
          </div>
        </div>

        <!-- In Progress (Blue) -->
        <div class="card bg-gradient-to-br from-blue-50 to-white border-l-4 border-l-blue-500 relative overflow-hidden group hover:shadow-md transition-shadow">
          <div class="relative z-10">
            <div class="text-gray-500 text-xs md:text-sm font-medium mb-1">In Process</div>
            <div class="text-2xl md:text-3xl font-bold text-blue-700">{{ stats().inProgress }}</div>
          </div>
          <div class="absolute right-0 top-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg class="w-12 h-12 md:w-16 md:h-16 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/>
            </svg>
          </div>
        </div>

        <!-- Yet to Start (Cyan) -->
        <div class="card bg-gradient-to-br from-cyan-50 to-white border-l-4 border-l-cyan-500 relative overflow-hidden group hover:shadow-md transition-shadow">
          <div class="relative z-10">
            <div class="text-gray-500 text-xs md:text-sm font-medium mb-1">Yet to Start</div>
            <div class="text-2xl md:text-3xl font-bold text-cyan-700">{{ stats().yetToStart }}</div>
          </div>
          <div class="absolute right-0 top-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg class="w-12 h-12 md:w-16 md:h-16 text-cyan-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clip-rule="evenodd"/>
            </svg>
          </div>
        </div>

        <!-- Rejected (Red) -->
        <div class="card bg-gradient-to-br from-red-50 to-white border-l-4 border-l-red-500 relative overflow-hidden group hover:shadow-md transition-shadow md:col-span-1 col-span-2">
          <div class="relative z-10 align-center">
            <div class="text-gray-500 text-xs md:text-sm font-medium mb-1">Rejected</div>
            <div class="text-2xl md:text-3xl font-bold text-red-700">{{ stats().rejected }}</div>
          </div>
          <div class="absolute right-0 top-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg class="w-12 h-12 md:w-16 md:h-16 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
            </svg>
          </div>
        </div>
      </div>

      <!-- Charts Section -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        
        <!-- Task Status Chart (Donut Style) -->
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span class="w-1 h-6 bg-emerald-500 rounded-full"></span>
            Task Status
          </h3>
          <div class="flex flex-col sm:flex-row items-center gap-6">
            <div class="w-48 h-48 md:w-64 md:h-64 shrink-0">
               <!-- Using PieChart with donut=true for single ring with segments -->
               <app-pie-chart [data]="taskStatusChartData()" [donut]="true" [size]="200"></app-pie-chart>
            </div>
            <div class="flex-1 w-full overflow-x-auto">
              <table class="w-full text-sm">
                <thead>
                  <tr class="text-left text-gray-500 border-b border-gray-100">
                    <th class="pb-2 font-medium">Status</th>
                    <th class="pb-2 font-medium text-right">Count</th>
                    <th class="pb-2 font-medium text-right">%</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                  @for (item of taskStatusData(); track item.status) {
                    <tr>
                      <td class="py-2 flex items-center gap-2">
                        <span class="w-3 h-3 rounded-full" [style.background-color]="item.color"></span>
                        {{ item.status }}
                      </td>
                      <td class="py-2 text-right font-medium">{{ item.count }}</td>
                      <td class="py-2 text-right text-gray-500">{{ item.percentage }}%</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Age Wise Chart (Pie Style) -->
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span class="w-1 h-6 bg-purple-500 rounded-full"></span>
            Age Wise
          </h3>
          <div class="flex flex-col sm:flex-row items-center gap-6">
             <div class="w-48 h-48 md:w-64 md:h-64 shrink-0">
               <app-pie-chart [data]="ageWiseChartData()" [size]="200"></app-pie-chart>
            </div>
             <div class="flex-1 w-full overflow-x-auto">
              <table class="w-full text-sm">
                <thead>
                  <tr class="text-left text-gray-500 border-b border-gray-100">
                    <th class="pb-2 font-medium">Ageing</th>
                    <th class="pb-2 font-medium text-right">Count</th>
                    <th class="pb-2 font-medium text-right">%</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                   @for (item of ageWiseData(); track item.days) {
                    <tr>
                      <td class="py-2 flex items-center gap-2">
                        <span class="w-3 h-3 rounded-full" [style.background-color]="item.color"></span>
                        {{ item.days }}
                      </td>
                       <td class="py-2 text-right font-medium">{{ item.count }}</td>
                      <td class="py-2 text-right text-gray-500">{{ item.percentage }}%</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Department Wise Ticket Count -->
      <div class="card">
        <h3 class="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
          <span class="w-1 h-6 bg-blue-500 rounded-full"></span>
          Department Wise Ticket Count
        </h3>
        
        <div class="space-y-4">
          @for (dept of departmentTicketData(); track dept.department) {
            <div>
              <div class="flex justify-between text-sm mb-1">
                <span class="font-medium text-gray-700 w-1/3 truncate">{{ dept.department }}</span>
                <span class="font-bold text-gray-900">{{ dept.count }}</span>
              </div>
              <div class="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  class="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-1000 ease-out"
                  [style.width.%]="(dept.count / maxTicketCount()) * 100">
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    /* Simple form-select override if Tailwind forms plugin is not present */
    .form-select {
        appearance: none;
        background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
        background-position: right 0.5rem center;
        background-repeat: no-repeat;
        background-size: 1.5em 1.5em;
    }
  `]
})
export class DashboardComponent {
  dashboardService = inject(DashboardService);

  viewMode = signal<'overall' | 'escalation'>('overall');

  // Signals from service
  stats = this.dashboardService.dashboardStats;
  taskStatusData = this.dashboardService.taskStatus;
  ageWiseData = this.dashboardService.ageWise;
  departmentTicketData = this.dashboardService.departmentWise;

  // Computed charts data
  taskStatusChartData = computed(() => {
    return this.taskStatusData().map(item => ({
      label: item.status,
      value: item.count,
      color: item.color,
      percentage: item.percentage
    }));
  });

  ageWiseChartData = computed(() => {
    return this.ageWiseData().map(item => ({
      label: item.days,
      value: item.count,
      color: item.color,
      percentage: item.percentage
    }));
  });

  // Computed max for bar charts
  maxTicketCount = computed(() => {
    return Math.max(...this.departmentTicketData().map(d => d.count), 1);
  });
}
