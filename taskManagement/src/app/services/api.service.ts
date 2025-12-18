import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Employee, Department, Branch, DashboardStats, TaskStatusItem, AgeWiseItem, DepartmentTicket } from '../models/interfaces';

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
    pagination?: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    totalPages: number;
}

@Injectable({
    providedIn: 'root'
})
export class ApiService {
    private http = inject(HttpClient);
    private baseUrl = 'http://localhost:3000/api';

    // Employee endpoints
    getEmployees(options?: { search?: string; page?: number; limit?: number }): Observable<PaginatedResponse<Employee>> {
        let params = new HttpParams();
        if (options?.search) params = params.set('search', options.search);
        if (options?.page) params = params.set('page', options.page.toString());
        if (options?.limit) params = params.set('limit', options.limit.toString());

        return this.http.get<ApiResponse<Employee[]>>(`${this.baseUrl}/employees`, { params }).pipe(
            map(res => ({
                data: res.data || [],
                total: res.pagination?.total || 0,
                page: res.pagination?.page || 1,
                totalPages: res.pagination?.totalPages || 1
            }))
        );
    }

    getEmployee(id: string): Observable<Employee | null> {
        return this.http.get<ApiResponse<Employee>>(`${this.baseUrl}/employees/${id}`).pipe(
            map(res => res.data || null)
        );
    }

    createEmployee(employee: Partial<Employee>): Observable<Employee | null> {
        return this.http.post<ApiResponse<Employee>>(`${this.baseUrl}/employees`, employee).pipe(
            map(res => res.data || null)
        );
    }

    updateEmployee(id: string, employee: Partial<Employee>): Observable<Employee | null> {
        return this.http.put<ApiResponse<Employee>>(`${this.baseUrl}/employees/${id}`, employee).pipe(
            map(res => res.data || null)
        );
    }

    deleteEmployee(id: string): Observable<boolean> {
        return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/employees/${id}`).pipe(
            map(res => res.success)
        );
    }

    generateEmployeeCode(): Observable<string> {
        return this.http.get<ApiResponse<{ code: string }>>(`${this.baseUrl}/employees/generate/code`).pipe(
            map(res => res.data?.code || 'EMPC001')
        );
    }

    // Master data endpoints
    getDepartments(): Observable<Department[]> {
        return this.http.get<ApiResponse<Department[]>>(`${this.baseUrl}/master/departments`).pipe(
            map(res => res.data || [])
        );
    }

    getBranches(): Observable<Branch[]> {
        return this.http.get<ApiResponse<Branch[]>>(`${this.baseUrl}/master/branches`).pipe(
            map(res => res.data || [])
        );
    }

    getDesignations(): Observable<string[]> {
        return this.http.get<ApiResponse<string[]>>(`${this.baseUrl}/master/designations`).pipe(
            map(res => res.data || [])
        );
    }

    // Dashboard endpoints
    getDashboardStats(): Observable<{
        stats: DashboardStats;
        taskStatus: TaskStatusItem[];
        ageWise: AgeWiseItem[];
        departmentTickets: DepartmentTicket[];
    }> {
        return this.http.get<ApiResponse<any>>(`${this.baseUrl}/dashboard/stats`).pipe(
            map(res => res.data)
        );
    }

    // Export endpoints
    exportToPdf(search?: string): void {
        let url = `${this.baseUrl}/export/pdf`;
        if (search) url += `?search=${encodeURIComponent(search)}`;
        window.open(url, '_blank');
    }

    exportToExcel(search?: string): void {
        let url = `${this.baseUrl}/export/excel`;
        if (search) url += `?search=${encodeURIComponent(search)}`;
        window.open(url, '_blank');
    }
}
