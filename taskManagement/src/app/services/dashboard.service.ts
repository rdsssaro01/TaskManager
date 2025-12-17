import { Injectable, signal } from '@angular/core';
import { DashboardStats, TaskStatusItem, AgeWiseItem, DepartmentTicket } from '../models/interfaces';

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private stats = signal<DashboardStats>({
        completed: 5,
        onHold: 3,
        inProgress: 7,
        yetToStart: 28,
        rejected: 3
    });

    private taskStatusData = signal<TaskStatusItem[]>([
        { status: 'Completed', count: 5, percentage: 10.87, color: '#10b981' },
        { status: 'On-Hold', count: 3, percentage: 6.52, color: '#f59e0b' },
        { status: 'In Process', count: 7, percentage: 15.22, color: '#3b82f6' },
        { status: 'Rejected', count: 3, percentage: 6.52, color: '#ef4444' },
        { status: 'Yet to Start', count: 28, percentage: 60.87, color: '#06b6d4' }
    ]);

    private ageWiseData = signal<AgeWiseItem[]>([
        { days: 'Below 2 Days', count: 4, percentage: 8, color: '#10b981' },
        { days: 'Below 5 Days', count: 4, percentage: 8, color: '#22c55e' },
        { days: 'Below 10 Days', count: 3, percentage: 6, color: '#84cc16' },
        { days: 'Below 20 Days', count: 30, percentage: 60, color: '#06b6d4' },
        { days: 'Below 30 Days', count: 0, percentage: 0, color: '#3b82f6' },
        { days: 'Above 30 Days', count: 9, percentage: 18, color: '#8b5cf6' }
    ]);

    private departmentTickets = signal<DepartmentTicket[]>([
        { department: 'DESIGN BD', count: 15 },
        { department: 'Designer', count: 22 },
        { department: 'IT Team HO', count: 18 },
        { department: 'Sales Team', count: 12 },
        { department: 'HR', count: 8 }
    ]);

    readonly dashboardStats = this.stats.asReadonly();
    readonly taskStatus = this.taskStatusData.asReadonly();
    readonly ageWise = this.ageWiseData.asReadonly();
    readonly departmentWise = this.departmentTickets.asReadonly();

    getStats(): DashboardStats {
        return this.stats();
    }

    getTaskStatusData(): TaskStatusItem[] {
        return this.taskStatusData();
    }

    getAgeWiseData(): AgeWiseItem[] {
        return this.ageWiseData();
    }

    getDepartmentTickets(): DepartmentTicket[] {
        return this.departmentTickets();
    }

    getTotalTasks(): number {
        const stats = this.stats();
        return stats.completed + stats.onHold + stats.inProgress + stats.yetToStart + stats.rejected;
    }
}
