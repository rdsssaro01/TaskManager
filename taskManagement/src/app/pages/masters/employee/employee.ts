import { Component, inject, signal, ViewChild, computed, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { EmployeeService } from '../../../services/employee.service';
import { Employee } from '../../../models/interfaces';
import { SidebarModalComponent } from '../../../components/sidebar-modal/sidebar-modal';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [FormsModule, RouterLink, SidebarModalComponent],
  template: `
    <div class="space-y-4">
      <!-- Breadcrumb -->
      <div class="flex items-center gap-2 text-sm text-gray-500 overflow-hidden text-ellipsis whitespace-nowrap">
        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"/>
        </svg>
        <span>Masters</span>
        <span>/</span>
        <span class="text-gray-800 font-medium">Employee</span>
      </div>

      <!-- Header -->
      <div class="flex flex-col gap-4">
        <div>
          <h1 class="text-xl font-bold text-red-600">Employee Master Report</h1>
          <p class="text-gray-500 text-sm">Detailed Insights into Employee Records and Roles</p>
        </div>
        
        <!-- Controls Bar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-3 rounded-lg shadow-sm">
          <!-- Search -->
          <div class="relative w-full sm:w-auto">
            <svg class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input 
              type="text" 
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearch()"
              placeholder="Search Employee"
              class="form-input pl-10 w-full sm:w-64"
            />
          </div>
          
          <!-- Actions -->
          <div class="flex items-center gap-2 sm:gap-3 self-end sm:self-auto">
            <!-- Create New Button -->
            <button (click)="openCreateForm()" class="btn btn-primary whitespace-nowrap text-sm px-3 py-2">
              <span class="hidden sm:inline">Create New</span>
              <span class="sm:hidden">Create</span>
            </button>
            
            <!-- Export PDF Button -->
            <button (click)="exportPdf()" 
                    class="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
                    title="Export to PDF">
              <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 13h6m-6 4h4"/>
              </svg>
            </button>
            
            <!-- Export Excel Button -->
            <button (click)="exportExcel()" 
                    class="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
                    title="Export to Excel">
              <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      @if (isLoading()) {
        <div class="flex items-center justify-center py-12">
          <svg class="w-8 h-8 animate-spin text-emerald-600" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      } @else {
        <!-- Table -->
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Employee Code</th>
                <th>Ext.Employee ID</th>
                <th>Employee Name</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Branch</th>
                <th>Status</th>
                <th>Create Date</th>
                <th>Created By</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (employee of employees(); track employee.id) {
                <tr class="hover:bg-gray-50">
                  <td class="font-medium">{{ employee.employeeCode }}</td>
                  <td>{{ employee.extEmployeeId }}</td>
                  <td>{{ employee.employeeName }}</td>
                  <td>
                    <a class="text-emerald-600 hover:underline cursor-pointer">{{ employee.department }}</a>
                  </td>
                  <td>{{ employee.designation }}</td>
                  <td>{{ employee.branch }}</td>
                  <td>
                    <span [class]="employee.status === 'Active' ? 'badge badge-active' : 'badge badge-inactive'">
                      <span class="w-1.5 h-1.5 rounded-full" 
                            [class]="employee.status === 'Active' ? 'bg-emerald-500' : 'bg-red-500'"></span>
                      {{ employee.status }}
                    </span>
                  </td>
                  <td class="text-gray-500 text-sm">{{ formatDate(employee.createDate) }}</td>
                  <td>{{ employee.createdBy }}</td>
                  <td>
                    <button (click)="openEditForm(employee)" 
                            class="p-1.5 hover:bg-emerald-50 rounded text-emerald-600 transition-colors">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                      </svg>
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="10" class="text-center py-8 text-gray-500">
                    No employees found
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div class="flex items-center gap-2 text-gray-600">
            <span>Items per page:</span>
            <select [(ngModel)]="itemsPerPage" (ngModelChange)="onPageSizeChange()" class="form-input w-auto py-1">
              <option [value]="5">5</option>
              <option [value]="10">10</option>
              <option [value]="25">25</option>
              <option [value]="50">50</option>
            </select>
          </div>
          
          <div class="flex flex-col xs:flex-row items-center gap-4">
            <span class="text-gray-600">{{ paginationInfo() }}</span>
            <div class="flex items-center gap-1">
              <button (click)="goToFirstPage()" 
                      [disabled]="currentPage() === 1"
                      class="p-1.5 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7"/>
                </svg>
              </button>
              <button (click)="previousPage()" 
                      [disabled]="currentPage() === 1"
                      class="p-1.5 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
                </svg>
              </button>
              <button (click)="nextPage()" 
                      [disabled]="currentPage() === totalPages()"
                      class="p-1.5 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                </svg>
              </button>
              <button (click)="goToLastPage()" 
                      [disabled]="currentPage() === totalPages()"
                      class="p-1.5 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      }
    </div>

    <!-- Employee Form Modal -->
    <app-sidebar-modal 
      #employeeModal
      [title]="isEditing() ? 'Edit Employee' : 'Create New Employee Master'"
      [subtitle]="isEditing() ? 'Update employee information' : 'Enter new employee info to keep your records organized.'"
      (onSave)="saveEmployee()"
      (onClose)="resetForm()">
      
      <form class="space-y-4">
        <!-- Employee ID -->
        <div>
          <label class="form-label">Employee ID</label>
          <input 
            type="text" 
            [(ngModel)]="formData.employeeCode" 
            name="employeeCode"
            class="form-input bg-gray-50"
            readonly
          />
        </div>
        
        <!-- Employee Name -->
        <div>
          <label class="form-label">Employee Name</label>
          <input 
            type="text" 
            [(ngModel)]="formData.employeeName" 
            name="employeeName"
            class="form-input"
            placeholder="Enter Employee Name"
          />
        </div>
        
        <!-- Gender -->
        <div>
          <label class="form-label">Gender</label>
          <select [(ngModel)]="formData.gender" name="gender" class="form-input">
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        
        <!-- Department -->
        <div>
          <label class="form-label">Department</label>
          <select [(ngModel)]="formData.department" name="department" class="form-input">
            <option value="">Select Department</option>
            @for (dept of departments(); track dept.id) {
              <option [value]="dept.name">{{ dept.name }}</option>
            }
          </select>
        </div>
        
        <!-- Designation -->
        <div>
          <label class="form-label">Designation</label>
          <select [(ngModel)]="formData.designation" name="designation" class="form-input">
            <option value="">Select Designation</option>
            @for (desig of designations(); track desig) {
              <option [value]="desig">{{ desig }}</option>
            }
          </select>
        </div>
        
        <!-- Report Manager -->
        <div>
          <label class="form-label">Report Manager</label>
          <select [(ngModel)]="formData.reportManager" name="reportManager" class="form-input">
            <option value="">Select Report Manager</option>
            @for (emp of employees(); track emp.id) {
              <option [value]="emp.employeeName">{{ emp.employeeName }}</option>
            }
          </select>
        </div>
        
        <!-- Branch -->
        <div>
          <label class="form-label">Branch</label>
          <select [(ngModel)]="formData.branch" name="branch" class="form-input">
            <option value="">Select Branch</option>
            @for (branch of branches(); track branch.id) {
              <option [value]="branch.name">{{ branch.name }}</option>
            }
          </select>
        </div>
        
        <!-- Toggles -->
        <div class="flex items-center gap-8 pt-2">
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-600">Active</span>
            <button 
              type="button"
              (click)="formData.status = formData.status === 'Active' ? 'InActive' : 'Active'"
              class="toggle"
              [class.active]="formData.status === 'Active'">
            </button>
          </div>
          
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-600">Head of Department</span>
            <button 
              type="button"
              (click)="formData.isHeadOfDepartment = !formData.isHeadOfDepartment"
              class="toggle"
              [class.active]="formData.isHeadOfDepartment">
            </button>
          </div>
        </div>
      </form>
    </app-sidebar-modal>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class EmployeeComponent implements OnInit {
  @ViewChild('employeeModal') employeeModal!: SidebarModalComponent;

  private employeeService = inject(EmployeeService);

  searchQuery = '';
  itemsPerPage = 10;
  currentPage = signal(1);
  totalPages = signal(1);
  totalItems = signal(0);
  isLoading = signal(false);
  isEditing = signal(false);
  editingId = signal<string | null>(null);

  employees = signal<Employee[]>([]);
  departments = this.employeeService.allDepartments;
  branches = this.employeeService.allBranches;
  designations = this.employeeService.allDesignations;

  formData: Partial<Employee> = this.getEmptyForm();

  ngOnInit(): void {
    this.loadEmployees();
  }

  private getEmptyForm(): Partial<Employee> {
    return {
      employeeCode: '',
      extEmployeeId: '',
      employeeName: '',
      department: '',
      designation: '',
      branch: '',
      status: 'Active',
      gender: '',
      reportManager: '',
      isHeadOfDepartment: false
    };
  }

  async loadEmployees(): Promise<void> {
    this.isLoading.set(true);
    try {
      const result = await this.employeeService.getEmployees({
        search: this.searchQuery,
        page: this.currentPage(),
        limit: this.itemsPerPage
      });
      this.employees.set(result.data);
      this.totalItems.set(result.total);
      this.totalPages.set(result.totalPages);
    } catch (err) {
      console.error('Failed to load employees:', err);
    } finally {
      this.isLoading.set(false);
    }
  }

  onSearch(): void {
    this.currentPage.set(1);
    this.loadEmployees();
  }

  paginationInfo = computed(() => {
    const total = this.totalItems();
    const start = (this.currentPage() - 1) * this.itemsPerPage + 1;
    const end = Math.min(this.currentPage() * this.itemsPerPage, total);
    return total > 0 ? `${start} - ${end} of ${total}` : '0 of 0';
  });

  onPageSizeChange(): void {
    this.currentPage.set(1);
    this.loadEmployees();
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
      this.loadEmployees();
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(p => p + 1);
      this.loadEmployees();
    }
  }

  goToFirstPage(): void {
    if (this.currentPage() !== 1) {
      this.currentPage.set(1);
      this.loadEmployees();
    }
  }

  goToLastPage(): void {
    if (this.currentPage() !== this.totalPages()) {
      this.currentPage.set(this.totalPages());
      this.loadEmployees();
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('.')[0] + 'Z';
  }

  async openCreateForm(): Promise<void> {
    this.isEditing.set(false);
    this.editingId.set(null);
    this.isLoading.set(true);
    try {
      const code = await this.employeeService.generateEmployeeCode();
      this.formData = {
        ...this.getEmptyForm(),
        employeeCode: code
      };
      this.employeeModal.open();
    } catch (err) {
      console.error('Failed to generate employee code:', err);
      alert('Failed to initialize create form. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }

  openEditForm(employee: Employee): void {
    this.isEditing.set(true);
    this.editingId.set(employee.id);
    this.formData = { ...employee };
    this.employeeModal.open();
  }

  async saveEmployee(): Promise<void> {
    // Validation
    const missingFields = [];
    if (!this.formData.employeeName) missingFields.push('Employee Name');
    if (!this.formData.department) missingFields.push('Department');
    if (!this.formData.branch) missingFields.push('Branch');

    if (missingFields.length > 0) {
      alert(`Please fill in all required fields: ${missingFields.join(', ')}`);
      return;
    }

    this.isLoading.set(true);
    try {
      if (this.isEditing() && this.editingId()) {
        await this.employeeService.updateEmployee(this.editingId()!, this.formData);
        alert(`Employee "${this.formData.employeeName}" updated successfully`);
      } else {
        await this.employeeService.addEmployee({
          employeeCode: this.formData.employeeCode!,
          extEmployeeId: this.formData.employeeCode!,
          employeeName: this.formData.employeeName!,
          department: this.formData.department!,
          designation: this.formData.designation!,
          branch: this.formData.branch!,
          status: this.formData.status as 'Active' | 'InActive',
          createDate: new Date().toISOString(),
          createdBy: 'USER001',
          gender: this.formData.gender,
          reportManager: this.formData.reportManager,
          isHeadOfDepartment: this.formData.isHeadOfDepartment
        });
        alert(`Employee "${this.formData.employeeName}" created successfully`);
      }

      await this.loadEmployees();
      this.employeeModal.close();
      this.resetForm();
    } catch (err) {
      console.error('Failed to save employee:', err);
      alert('Failed to save employee. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }

  resetForm(): void {
    this.formData = this.getEmptyForm();
    this.isEditing.set(false);
    this.editingId.set(null);
  }

  exportPdf(): void {
    this.employeeService.exportToPdf(this.searchQuery);
  }

  exportExcel(): void {
    this.employeeService.exportToExcel(this.searchQuery);
  }
}
