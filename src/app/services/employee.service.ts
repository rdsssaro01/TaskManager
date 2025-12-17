import { Injectable, signal, inject } from '@angular/core';
import { Employee, Department, Branch } from '../models/interfaces';
import { ApiService } from './api.service';
import { firstValueFrom } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class EmployeeService {
    private api = inject(ApiService);

    // Fallback mock data (used when API is not available)
    private mockEmployees: Employee[] = [
        {
            id: '1',
            employeeCode: 'EMPC001',
            extEmployeeId: 'EMPC001',
            employeeName: 'Elanchezhian S',
            department: 'IT Team HO',
            designation: 'Head',
            branch: 'Coimbatore HO',
            status: 'InActive',
            createDate: '2025-11-04T00:00:00.000Z',
            createdBy: 'I0001',
            gender: 'Male',
            isHeadOfDepartment: true
        },
        {
            id: '2',
            employeeCode: 'EMPC002',
            extEmployeeId: 'EMPC002',
            employeeName: 'Aravith',
            department: 'IT Team HO',
            designation: 'Asst. Manager IT',
            branch: 'Coimbatore HO',
            status: 'Active',
            createDate: '2025-11-04T00:00:00.000Z',
            createdBy: 'I0001',
            gender: 'Male'
        },
        {
            id: '3',
            employeeCode: 'EMPC003',
            extEmployeeId: 'EMPC003',
            employeeName: 'Vignesh',
            department: 'IT Team HO',
            designation: 'Asst. Manager IT',
            branch: 'Coimbatore HO',
            status: 'Active',
            createDate: '2025-11-04T00:00:00.000Z',
            createdBy: 'I0001',
            gender: 'Male'
        },
        {
            id: '4',
            employeeCode: 'EMPC006',
            extEmployeeId: 'EMPC006',
            employeeName: 'Arikesava pandiyan',
            department: 'IT Team HO',
            designation: 'Head',
            branch: 'Coimbatore HO',
            status: 'Active',
            createDate: '2025-11-10T00:00:00.000Z',
            createdBy: 'USER004',
            gender: 'Male'
        },
        {
            id: '5',
            employeeCode: 'EMPC007',
            extEmployeeId: 'EMPC007',
            employeeName: 'Janani',
            department: 'IT Team HO',
            designation: 'Head',
            branch: 'Chennai Pallavaram Branch',
            status: 'Active',
            createDate: '2025-11-11T00:00:00.000Z',
            createdBy: 'USER001',
            gender: 'Female'
        },
        {
            id: '6',
            employeeCode: 'EMPC004',
            extEmployeeId: 'EMPC004',
            employeeName: 'Swarna malika',
            department: 'Sales Team',
            designation: 'Junior Sales Person',
            branch: 'Chennai Pallavaram Branch',
            status: 'Active',
            createDate: '2025-11-04T00:00:00.000Z',
            createdBy: 'I0001',
            gender: 'Female'
        },
        {
            id: '7',
            employeeCode: 'EMPC005',
            extEmployeeId: 'EMPC005',
            employeeName: 'Jaymurugan',
            department: 'Designer',
            designation: 'Head',
            branch: 'Chennai Pallavaram Branch',
            status: 'Active',
            createDate: '2025-11-10T00:00:00.000Z',
            createdBy: 'USER004',
            gender: 'Male'
        },
        {
            id: '8',
            employeeCode: 'EMPC008',
            extEmployeeId: 'EMPC008',
            employeeName: 'Kamalosh',
            department: 'Designer',
            designation: 'Senior Design Person',
            branch: 'Coimbatore HO',
            status: 'Active',
            createDate: '2025-11-13T00:00:00.000Z',
            createdBy: 'USER004',
            gender: 'Male'
        }
    ];

    private departments = signal<Department[]>([
        { id: '1', name: 'IT Team HO', code: 'IT' },
        { id: '2', name: 'Sales Team', code: 'SALES' },
        { id: '3', name: 'Designer', code: 'DES' },
        { id: '4', name: 'HR', code: 'HR' },
        { id: '5', name: 'Finance', code: 'FIN' }
    ]);

    private branches = signal<Branch[]>([
        { id: '1', name: 'Coimbatore HO' },
        { id: '2', name: 'Chennai Pallavaram Branch' },
        { id: '3', name: 'Bangalore Branch' },
        { id: '4', name: 'Mumbai Branch' }
    ]);

    private designations = signal<string[]>([
        'Head',
        'Asst. Manager IT',
        'Junior Sales Person',
        'Senior Design Person',
        'Manager',
        'Team Lead',
        'Executive'
    ]);

    private useApi = signal(true);

    readonly allDepartments = this.departments.asReadonly();
    readonly allBranches = this.branches.asReadonly();
    readonly allDesignations = this.designations.asReadonly();

    constructor() {
        this.loadMasterData();
    }

    private async loadMasterData(): Promise<void> {
        try {
            const [depts, brnchs, desigs] = await Promise.all([
                firstValueFrom(this.api.getDepartments()),
                firstValueFrom(this.api.getBranches()),
                firstValueFrom(this.api.getDesignations())
            ]);
            if (depts.length > 0) this.departments.set(depts);
            if (brnchs.length > 0) this.branches.set(brnchs);
            if (desigs.length > 0) this.designations.set(desigs);
        } catch (err) {
            console.log('Using fallback master data');
            this.useApi.set(false);
        }
    }

    async getEmployees(options?: { search?: string; page?: number; limit?: number }): Promise<{
        data: Employee[];
        total: number;
        page: number;
        totalPages: number;
    }> {
        try {
            if (this.useApi()) {
                return await firstValueFrom(this.api.getEmployees(options));
            }
        } catch (err) {
            console.log('API unavailable, using mock data');
            this.useApi.set(false);
        }

        // Fallback to mock data
        let filtered = [...this.mockEmployees];
        if (options?.search) {
            const searchLower = options.search.toLowerCase();
            filtered = filtered.filter(emp =>
                emp.employeeName.toLowerCase().includes(searchLower) ||
                emp.employeeCode.toLowerCase().includes(searchLower) ||
                emp.department.toLowerCase().includes(searchLower)
            );
        }

        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const start = (page - 1) * limit;

        return {
            data: filtered.slice(start, start + limit),
            total: filtered.length,
            page,
            totalPages: Math.ceil(filtered.length / limit)
        };
    }

    async addEmployee(employee: Omit<Employee, 'id'>): Promise<Employee | null> {
        try {
            if (this.useApi()) {
                return await firstValueFrom(this.api.createEmployee(employee));
            }
        } catch (err) {
            console.log('API unavailable');
        }

        // Fallback mock
        const newId = (Math.max(...this.mockEmployees.map(e => parseInt(e.id))) + 1).toString();
        const newEmployee: Employee = { ...employee, id: newId } as Employee;
        this.mockEmployees.push(newEmployee);
        return newEmployee;
    }

    async updateEmployee(id: string, updates: Partial<Employee>): Promise<Employee | null> {
        try {
            if (this.useApi()) {
                return await firstValueFrom(this.api.updateEmployee(id, updates));
            }
        } catch (err) {
            console.log('API unavailable');
        }

        // Fallback mock
        const index = this.mockEmployees.findIndex(e => e.id === id);
        if (index >= 0) {
            this.mockEmployees[index] = { ...this.mockEmployees[index], ...updates };
            return this.mockEmployees[index];
        }
        return null;
    }

    async deleteEmployee(id: string): Promise<boolean> {
        try {
            if (this.useApi()) {
                return await firstValueFrom(this.api.deleteEmployee(id));
            }
        } catch (err) {
            console.log('API unavailable');
        }

        // Fallback mock
        const index = this.mockEmployees.findIndex(e => e.id === id);
        if (index >= 0) {
            this.mockEmployees.splice(index, 1);
            return true;
        }
        return false;
    }

    async generateEmployeeCode(): Promise<string> {
        try {
            if (this.useApi()) {
                return await firstValueFrom(this.api.generateEmployeeCode());
            }
        } catch (err) {
            console.log('API unavailable');
        }

        // Fallback mock
        const maxCode = Math.max(...this.mockEmployees.map(e => {
            const num = parseInt(e.employeeCode.replace('EMPC', ''));
            return isNaN(num) ? 0 : num;
        }));
        return `EMPC${String(maxCode + 1).padStart(3, '0')}`;
    }

    exportToPdf(search?: string): void {
        if (this.useApi()) {
            this.api.exportToPdf(search);
        } else {
            alert('Export is only available when connected to the API server');
        }
    }

    exportToExcel(search?: string): void {
        if (this.useApi()) {
            this.api.exportToExcel(search);
        } else {
            alert('Export is only available when connected to the API server');
        }
    }
}
