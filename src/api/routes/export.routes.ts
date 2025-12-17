import { Router, Request, Response } from 'express';
import ExcelJS from 'exceljs';
import { query, isDatabaseConnected, mockEmployees } from '../db';

const router = Router();

// Get employees data (from DB or mock)
async function getEmployeesForExport(search?: string) {
    if (isDatabaseConnected()) {
        let sql = `
      SELECT employee_code, ext_employee_id, employee_name, department, 
             designation, branch, status, gender, created_at, created_by
      FROM employees
    `;
        const params: any[] = [];

        if (search) {
            sql += ` WHERE employee_name ILIKE $1 OR employee_code ILIKE $1 OR department ILIKE $1`;
            params.push(`%${search}%`);
        }

        sql += ` ORDER BY employee_code`;
        const result = await query(sql, params);
        return result.rows;
    } else {
        let filtered = [...mockEmployees];
        if (search) {
            const searchLower = search.toLowerCase();
            filtered = filtered.filter(emp =>
                emp.employee_name.toLowerCase().includes(searchLower) ||
                emp.employee_code.toLowerCase().includes(searchLower) ||
                emp.department.toLowerCase().includes(searchLower)
            );
        }
        return filtered;
    }
}

// Export employees to PDF (HTML-based for print)
router.get('/pdf', async (req: Request, res: Response): Promise<void> => {
    try {
        const { search } = req.query;
        const employees = await getEmployeesForExport(search as string);

        // Generate HTML for printing
        const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Employee Master Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #065f46; text-align: center; }
          .date { text-align: center; color: #666; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; }
          th { background: #065f46; color: white; padding: 10px; text-align: left; font-size: 12px; }
          td { padding: 8px; border-bottom: 1px solid #e2e8f0; font-size: 11px; }
          tr:nth-child(even) { background: #f8fafc; }
          .status-active { color: #065f46; font-weight: bold; }
          .status-inactive { color: #991b1b; font-weight: bold; }
          .footer { margin-top: 20px; text-align: left; color: #999; font-size: 12px; }
          @media print {
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <h1>Employee Master Report</h1>
        <p class="date">Generated on: ${new Date().toLocaleString()}</p>
        <button onclick="window.print()" style="margin-bottom: 20px; padding: 10px 20px; background: #065f46; color: white; border: none; cursor: pointer;">Print / Save as PDF</button>
        <table>
          <thead>
            <tr>
              <th>Employee Code</th>
              <th>Employee Name</th>
              <th>Department</th>
              <th>Designation</th>
              <th>Branch</th>
              <th>Status</th>
              <th>Created By</th>
            </tr>
          </thead>
          <tbody>
            ${employees.map((emp: any) => `
              <tr>
                <td>${emp.employee_code || ''}</td>
                <td>${emp.employee_name || ''}</td>
                <td>${emp.department || ''}</td>
                <td>${emp.designation || ''}</td>
                <td>${emp.branch || ''}</td>
                <td class="${emp.status === 'Active' ? 'status-active' : 'status-inactive'}">${emp.status || ''}</td>
                <td>${emp.created_by || ''}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <p class="footer">Total: ${employees.length} employees</p>
        <script>
          // Auto-print on load if preferred
          // window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;

        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    } catch (err) {
        console.error('Error generating PDF:', err);
        res.status(500).json({ success: false, message: 'Failed to generate PDF' });
    }
});

// Export employees to Excel
router.get('/excel', async (req: Request, res: Response): Promise<void> => {
    try {
        const { search } = req.query;
        const employees = await getEmployeesForExport(search as string);

        // Create workbook
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'Task Management System';
        workbook.created = new Date();

        const worksheet = workbook.addWorksheet('Employees', {
            headerFooter: {
                firstHeader: 'Employee Master Report'
            }
        });

        // Define columns
        worksheet.columns = [
            { header: 'Employee Code', key: 'employee_code', width: 15 },
            { header: 'Ext. Employee ID', key: 'ext_employee_id', width: 15 },
            { header: 'Employee Name', key: 'employee_name', width: 25 },
            { header: 'Department', key: 'department', width: 15 },
            { header: 'Designation', key: 'designation', width: 18 },
            { header: 'Branch', key: 'branch', width: 25 },
            { header: 'Status', key: 'status', width: 10 },
            { header: 'Gender', key: 'gender', width: 10 },
            { header: 'Created Date', key: 'created_at', width: 20 },
            { header: 'Created By', key: 'created_by', width: 12 }
        ];

        // Style header row
        worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        worksheet.getRow(1).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF065F46' }
        };
        worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };
        worksheet.getRow(1).height = 25;

        // Add data rows
        employees.forEach((emp: any, index: number) => {
            const row = worksheet.addRow({
                employee_code: emp.employee_code,
                ext_employee_id: emp.ext_employee_id,
                employee_name: emp.employee_name,
                department: emp.department,
                designation: emp.designation,
                branch: emp.branch,
                status: emp.status,
                gender: emp.gender,
                created_at: emp.created_at ? new Date(emp.created_at).toLocaleDateString() : '',
                created_by: emp.created_by
            });

            // Alternate row colors
            if (index % 2 === 0) {
                row.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFF8FAFC' }
                };
            }

            // Color status cell
            const statusCell = row.getCell('status');
            if (emp.status === 'Active') {
                statusCell.font = { color: { argb: 'FF065F46' } };
            } else {
                statusCell.font = { color: { argb: 'FF991B1B' } };
            }
        });

        // Add borders to all cells
        worksheet.eachRow((row) => {
            row.eachCell((cell) => {
                cell.border = {
                    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                    right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
                };
            });
        });

        // Set response headers
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=employees.xlsx');

        await workbook.xlsx.write(res);
        res.end();
    } catch (err) {
        console.error('Error generating Excel:', err);
        res.status(500).json({ success: false, message: 'Failed to generate Excel' });
    }
});

export default router;
