import { Request, Response } from 'express';
import { Employee } from '../models/employee.model';

// In-memory storage for now
let employees: Employee[] = [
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
    }
];

export class EmployeeController {
    getAll = (req: Request, res: Response) => {
        const { search, page = 1, limit = 10 } = req.query;
        let filtered = [...employees];

        if (search) {
            const q = (search as string).toLowerCase();
            filtered = filtered.filter(e =>
                e.employeeName.toLowerCase().includes(q) ||
                e.employeeCode.toLowerCase().includes(q)
            );
        }

        const total = filtered.length;
        const startIndex = (Number(page) - 1) * Number(limit);
        const endIndex = startIndex + Number(limit);
        const data = filtered.slice(startIndex, endIndex);

        res.json({
            success: true,
            data,
            pagination: {
                total,
                page: Number(page),
                limit: Number(limit),
                totalPages: Math.ceil(total / Number(limit))
            }
        });
    };

    getOne = (req: Request, res: Response) => {
        const emp = employees.find(e => e.id === req.params.id);
        if (!emp) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }
        res.json({ success: true, data: emp });
    };

    create = (req: Request, res: Response) => {
        const newId = (Math.max(...employees.map(e => parseInt(e.id || '0'))) + 1).toString();
        const newEmp: Employee = { ...req.body, id: newId };
        employees.push(newEmp);
        res.json({ success: true, data: newEmp });
    };

    update = (req: Request, res: Response) => {
        const index = employees.findIndex(e => e.id === req.params.id);
        if (index === -1) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }
        employees[index] = { ...employees[index], ...req.body };
        res.json({ success: true, data: employees[index] });
    };

    delete = (req: Request, res: Response) => {
        const index = employees.findIndex(e => e.id === req.params.id);
        if (index === -1) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }
        employees.splice(index, 1);
        res.json({ success: true });
    };

    generateCode = (req: Request, res: Response) => {
        const maxCode = Math.max(...employees.map(e => {
            const num = parseInt(e.employeeCode.replace('EMPC', ''));
            return isNaN(num) ? 0 : num;
        }), 0);
        const code = `EMPC${String(maxCode + 1).padStart(3, '0')}`;
        res.json({ success: true, data: { code } });
    };
}
