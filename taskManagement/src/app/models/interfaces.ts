// Employee interface
export interface Employee {
    id: string;
    employeeCode: string;
    extEmployeeId: string;
    employeeName: string;
    department: string;
    designation: string;
    branch: string;
    status: 'Active' | 'InActive';
    createDate: string;
    createdBy: string;
    gender?: string;
    reportManager?: string;
    isHeadOfDepartment?: boolean;
}

// Department interface
export interface Department {
    id: string;
    name: string;
    code: string;
}

// Branch interface
export interface Branch {
    id: string;
    name: string;
}

// Dashboard stats interface
export interface DashboardStats {
    completed: number;
    onHold: number;
    inProgress: number;
    yetToStart: number;
    rejected: number;
}

// Task status item
export interface TaskStatusItem {
    status: string;
    count: number;
    percentage: number;
    color: string;
}

// Age wise item
export interface AgeWiseItem {
    days: string;
    count: number;
    percentage: number;
    color: string;
}

// Department ticket count
export interface DepartmentTicket {
    department: string;
    count: number;
}

// User interface
export interface User {
    id: string;
    username: string;
    name: string;
    role: string;
    avatar?: string;
}

// Login credentials
export interface LoginCredentials {
    username: string;
    password: string;
}

// API Response wrapper
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
}
