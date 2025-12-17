import { Router, Request, Response } from 'express';
import { query } from '../db';

const router = Router();

// Get dashboard statistics
router.get('/stats', async (_req: Request, res: Response) => {
    try {
        // Get task status counts (simulated from employee status for now)
        const statsResult = await query(`
      SELECT 
        COUNT(*) FILTER (WHERE status = 'Active') as active_count,
        COUNT(*) FILTER (WHERE status = 'InActive') as inactive_count,
        COUNT(*) as total
      FROM employees
    `);

        const stats = statsResult.rows[0];

        // Return dashboard data
        res.json({
            success: true,
            data: {
                stats: {
                    completed: 5,
                    onHold: 3,
                    inProgress: 7,
                    yetToStart: 28,
                    rejected: 3
                },
                taskStatus: [
                    { status: 'Completed', count: 5, percentage: 10.87, color: '#10b981' },
                    { status: 'On-Hold', count: 3, percentage: 6.52, color: '#f59e0b' },
                    { status: 'In Process', count: 7, percentage: 15.22, color: '#3b82f6' },
                    { status: 'Rejected', count: 3, percentage: 6.52, color: '#ef4444' },
                    { status: 'Yet to Start', count: 28, percentage: 60.87, color: '#06b6d4' }
                ],
                ageWise: [
                    { days: 'Below 2 Days', count: 4, percentage: 8, color: '#10b981' },
                    { days: 'Below 5 Days', count: 4, percentage: 8, color: '#22c55e' },
                    { days: 'Below 10 Days', count: 3, percentage: 6, color: '#84cc16' },
                    { days: 'Below 20 Days', count: 30, percentage: 60, color: '#06b6d4' },
                    { days: 'Below 30 Days', count: 0, percentage: 0, color: '#3b82f6' },
                    { days: 'Above 30 Days', count: 9, percentage: 18, color: '#8b5cf6' }
                ],
                departmentTickets: [
                    { department: 'DESIGN BD', count: 15 },
                    { department: 'Designer', count: 22 },
                    { department: 'IT Team HO', count: 18 },
                    { department: 'Sales Team', count: 12 },
                    { department: 'HR', count: 8 }
                ],
                employeeStats: {
                    active: parseInt(stats.active_count),
                    inactive: parseInt(stats.inactive_count),
                    total: parseInt(stats.total)
                }
            }
        });
    } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
    }
});

export default router;
