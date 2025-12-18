import { Router, Request, Response } from 'express';
import { query, isDatabaseConnected, mockEmployees } from '../db';

const router = Router();

// Map database row to frontend format
function mapEmployee(row: any) {
    return {
        id: row.id?.toString() || row.id,
        employeeCode: row.employee_code,
        extEmployeeId: row.ext_employee_id,
        employeeName: row.employee_name,
        department: row.department,
        designation: row.designation,
        branch: row.branch,
        status: row.status,
        gender: row.gender,
        reportManager: row.report_manager,
        isHeadOfDepartment: row.is_head_of_department,
        createDate: row.created_at?.toISOString?.() || row.created_at || new Date().toISOString(),
        createdBy: row.created_by
    };
}

// Get all employees with search and pagination
router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const { search, page = '1', limit = '10' } = req.query;
        const pageNum = parseInt(page as string);
        const limitNum = parseInt(limit as string);
        const offset = (pageNum - 1) * limitNum;

        if (isDatabaseConnected()) {
            // Use database
            let sql = `
        SELECT id, employee_code, ext_employee_id, employee_name, department, 
               designation, branch, status, gender, report_manager, 
               is_head_of_department, created_at, created_by
        FROM employees
      `;
            const params: any[] = [];

            if (search) {
                sql += ` WHERE employee_name ILIKE $1 OR employee_code ILIKE $1 OR department ILIKE $1 OR branch ILIKE $1`;
                params.push(`%${search}%`);
            }

            sql += ` ORDER BY id DESC`;

            const countSql = search
                ? `SELECT COUNT(*) FROM employees WHERE employee_name ILIKE $1 OR employee_code ILIKE $1 OR department ILIKE $1 OR branch ILIKE $1`
                : `SELECT COUNT(*) FROM employees`;
            const countResult = await query(countSql, search ? [`%${search}%`] : []);
            const total = parseInt(countResult.rows[0].count);

            sql += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
            params.push(limitNum, offset);

            const result = await query(sql, params);

            res.json({
                success: true,
                data: result.rows.map(mapEmployee),
                pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) }
            });
        } else {
            // Use mock data
            let filtered = [...mockEmployees];
            if (search) {
                const searchLower = (search as string).toLowerCase();
                filtered = filtered.filter(emp =>
                    emp.employee_name.toLowerCase().includes(searchLower) ||
                    emp.employee_code.toLowerCase().includes(searchLower) ||
                    emp.department.toLowerCase().includes(searchLower) ||
                    emp.branch.toLowerCase().includes(searchLower)
                );
            }

            const total = filtered.length;
            const paged = filtered.slice(offset, offset + limitNum);

            res.json({
                success: true,
                data: paged.map(mapEmployee),
                pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) }
            });
        }
    } catch (err) {
        console.error('Error fetching employees:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch employees' });
    }
});

// Get single employee by ID
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        if (isDatabaseConnected()) {
            const result = await query(`SELECT * FROM employees WHERE id = $1`, [id]);
            if (result.rows.length === 0) {
                res.status(404).json({ success: false, message: 'Employee not found' });
                return;
            }
            res.json({ success: true, data: mapEmployee(result.rows[0]) });
        } else {
            const emp = mockEmployees.find(e => e.id === id);
            if (!emp) {
                res.status(404).json({ success: false, message: 'Employee not found' });
                return;
            }
            res.json({ success: true, data: mapEmployee(emp) });
        }
    } catch (err) {
        console.error('Error fetching employee:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch employee' });
    }
});

// Create new employee
router.post('/', async (req: Request, res: Response): Promise<void> => {
    try {
        const {
            employeeCode, extEmployeeId, employeeName, department, designation,
            branch, status, gender, reportManager, isHeadOfDepartment, createdBy
        } = req.body;

        if (isDatabaseConnected()) {
            const result = await query(
                `INSERT INTO employees (employee_code, ext_employee_id, employee_name, department, 
          designation, branch, status, gender, report_manager, is_head_of_department, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING *`,
                [employeeCode, extEmployeeId || employeeCode, employeeName, department,
                    designation, branch, status || 'Active', gender, reportManager,
                    isHeadOfDepartment || false, createdBy || 'USER001']
            );
            res.status(201).json({ success: true, data: mapEmployee(result.rows[0]) });
        } else {
            // Mock create
            const newId = (Math.max(...mockEmployees.map(e => parseInt(e.id))) + 1).toString();
            const newEmp = {
                id: newId,
                employee_code: employeeCode,
                ext_employee_id: extEmployeeId || employeeCode,
                employee_name: employeeName,
                department,
                designation,
                branch,
                status: status || 'Active',
                gender,
                report_manager: reportManager,
                is_head_of_department: isHeadOfDepartment || false,
                created_at: new Date(),
                created_by: createdBy || 'USER001'
            };
            mockEmployees.push(newEmp);
            res.status(201).json({ success: true, data: mapEmployee(newEmp) });
        }
    } catch (err: any) {
        console.error('Error creating employee:', err);
        if (err.code === '23505') {
            res.status(400).json({ success: false, message: 'Employee code already exists' });
        } else {
            res.status(500).json({ success: false, message: 'Failed to create employee' });
        }
    }
});

// Update employee
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const {
            employeeName, department, designation, branch, status,
            gender, reportManager, isHeadOfDepartment
        } = req.body;

        if (isDatabaseConnected()) {
            const result = await query(
                `UPDATE employees 
         SET employee_name = COALESCE($1, employee_name),
             department = COALESCE($2, department),
             designation = COALESCE($3, designation),
             branch = COALESCE($4, branch),
             status = COALESCE($5, status),
             gender = COALESCE($6, gender),
             report_manager = COALESCE($7, report_manager),
             is_head_of_department = COALESCE($8, is_head_of_department)
         WHERE id = $9
         RETURNING *`,
                [employeeName, department, designation, branch, status, gender, reportManager, isHeadOfDepartment, id]
            );

            if (result.rows.length === 0) {
                res.status(404).json({ success: false, message: 'Employee not found' });
                return;
            }
            res.json({ success: true, data: mapEmployee(result.rows[0]) });
        } else {
            const index = mockEmployees.findIndex(e => e.id === id);
            if (index === -1) {
                res.status(404).json({ success: false, message: 'Employee not found' });
                return;
            }
            const emp = mockEmployees[index];
            emp.employee_name = employeeName ?? emp.employee_name;
            emp.department = department ?? emp.department;
            emp.designation = designation ?? emp.designation;
            emp.branch = branch ?? emp.branch;
            emp.status = status ?? emp.status;
            emp.gender = gender ?? emp.gender;
            emp.report_manager = reportManager ?? emp.report_manager;
            emp.is_head_of_department = isHeadOfDepartment ?? emp.is_head_of_department;
            res.json({ success: true, data: mapEmployee(emp) });
        }
    } catch (err) {
        console.error('Error updating employee:', err);
        res.status(500).json({ success: false, message: 'Failed to update employee' });
    }
});

// Delete employee
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        if (isDatabaseConnected()) {
            const result = await query(`DELETE FROM employees WHERE id = $1 RETURNING id`, [id]);
            if (result.rows.length === 0) {
                res.status(404).json({ success: false, message: 'Employee not found' });
                return;
            }
            res.json({ success: true, message: 'Employee deleted successfully' });
        } else {
            const index = mockEmployees.findIndex(e => e.id === id);
            if (index === -1) {
                res.status(404).json({ success: false, message: 'Employee not found' });
                return;
            }
            mockEmployees.splice(index, 1);
            res.json({ success: true, message: 'Employee deleted successfully' });
        }
    } catch (err) {
        console.error('Error deleting employee:', err);
        res.status(500).json({ success: false, message: 'Failed to delete employee' });
    }
});

// Get next employee code
router.get('/generate/code', async (_req: Request, res: Response): Promise<void> => {
    try {
        let nextCode = 'EMPC001';

        if (isDatabaseConnected()) {
            const result = await query(`SELECT employee_code FROM employees ORDER BY id DESC LIMIT 1`);
            if (result.rows.length > 0) {
                const lastCode = result.rows[0].employee_code;
                const num = parseInt(lastCode.replace('EMPC', '')) + 1;
                nextCode = `EMPC${String(num).padStart(3, '0')}`;
            }
        } else {
            const maxCode = Math.max(...mockEmployees.map(e => parseInt(e.employee_code.replace('EMPC', '')) || 0));
            nextCode = `EMPC${String(maxCode + 1).padStart(3, '0')}`;
        }

        res.json({ success: true, data: { code: nextCode } });
    } catch (err) {
        console.error('Error generating employee code:', err);
        res.status(500).json({ success: false, message: 'Failed to generate code' });
    }
});

export default router;
