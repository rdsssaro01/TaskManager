import { Router, Request, Response } from 'express';
import { isDatabaseConnected, mockDepartments, mockBranches } from '../db';
import { query } from '../db';

const router = Router();

// Get all departments
router.get('/departments', async (_req: Request, res: Response): Promise<void> => {
    try {
        if (isDatabaseConnected()) {
            const result = await query(`SELECT id, name, code FROM departments ORDER BY name`);
            res.json({
                success: true,
                data: result.rows.map((row: any) => ({
                    id: row.id.toString(),
                    name: row.name,
                    code: row.code
                }))
            });
        } else {
            res.json({ success: true, data: mockDepartments });
        }
    } catch (err) {
        console.error('Error fetching departments:', err);
        res.json({ success: true, data: mockDepartments });
    }
});

// Get all branches
router.get('/branches', async (_req: Request, res: Response): Promise<void> => {
    try {
        if (isDatabaseConnected()) {
            const result = await query(`SELECT id, name FROM branches ORDER BY name`);
            res.json({
                success: true,
                data: result.rows.map((row: any) => ({
                    id: row.id.toString(),
                    name: row.name
                }))
            });
        } else {
            res.json({ success: true, data: mockBranches });
        }
    } catch (err) {
        console.error('Error fetching branches:', err);
        res.json({ success: true, data: mockBranches });
    }
});

// Get all designations
router.get('/designations', async (_req: Request, res: Response): Promise<void> => {
    const defaultDesignations = [
        'Head',
        'Asst. Manager IT',
        'Junior Sales Person',
        'Senior Design Person',
        'Manager',
        'Team Lead',
        'Executive'
    ];

    try {
        if (isDatabaseConnected()) {
            const result = await query(`SELECT DISTINCT designation FROM employees WHERE designation IS NOT NULL ORDER BY designation`);
            res.json({
                success: true,
                data: result.rows.map((row: any) => row.designation)
            });
        } else {
            res.json({ success: true, data: defaultDesignations });
        }
    } catch (err) {
        console.error('Error fetching designations:', err);
        res.json({ success: true, data: defaultDesignations });
    }
});

export default router;
