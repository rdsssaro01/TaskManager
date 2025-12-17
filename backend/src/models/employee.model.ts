export interface Employee {
    id?: string;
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
