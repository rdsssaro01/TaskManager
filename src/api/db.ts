import { Pool, PoolConfig } from 'pg';

// Database configuration from environment variables
const dbConfig: PoolConfig = {
    host: process.env['DB_HOST'] || 'localhost',
    port: parseInt(process.env['DB_PORT'] || '5432'),
    database: process.env['DB_NAME'] || 'taskmanagement',
    user: process.env['DB_USER'] || 'postgres',
    password: process.env['DB_PASSWORD'] || 'postgres',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
};

// Track database connection status
let isDbConnected = false;

// Create connection pool
export const pool = new Pool(dbConfig);

// Test connection
pool.on('connect', () => {
    console.log('Connected to PostgreSQL database');
    isDbConnected = true;
});

pool.on('error', (err) => {
    console.error('Database pool error:', err.message);
    isDbConnected = false;
});

// Check if database is available
export function isDatabaseConnected(): boolean {
    return isDbConnected;
}

// Initialize database tables
export async function initDatabase(): Promise<boolean> {
    try {
        const client = await pool.connect();
        try {
            // Create employees table
            await client.query(`
        CREATE TABLE IF NOT EXISTS employees (
          id SERIAL PRIMARY KEY,
          employee_code VARCHAR(20) UNIQUE NOT NULL,
          ext_employee_id VARCHAR(20),
          employee_name VARCHAR(100) NOT NULL,
          department VARCHAR(50),
          designation VARCHAR(50),
          branch VARCHAR(100),
          status VARCHAR(10) DEFAULT 'Active',
          gender VARCHAR(10),
          report_manager VARCHAR(100),
          is_head_of_department BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_by VARCHAR(50)
        )
      `);

            // Create departments table
            await client.query(`
        CREATE TABLE IF NOT EXISTS departments (
          id SERIAL PRIMARY KEY,
          name VARCHAR(50) NOT NULL,
          code VARCHAR(10) NOT NULL
        )
      `);

            // Create branches table
            await client.query(`
        CREATE TABLE IF NOT EXISTS branches (
          id SERIAL PRIMARY KEY,
          name VARCHAR(100) NOT NULL
        )
      `);

            // Check if we need to seed initial data
            const { rows } = await client.query('SELECT COUNT(*) FROM employees');
            if (parseInt(rows[0].count) === 0) {
                await seedInitialData(client);
            }

            console.log('Database tables initialized');
            isDbConnected = true;
            return true;
        } finally {
            client.release();
        }
    } catch (err: any) {
        console.error('Database not available:', err.message);
        isDbConnected = false;
        return false;
    }
}

// Seed initial data
async function seedInitialData(client: any): Promise<void> {
    // Insert departments
    await client.query(`
    INSERT INTO departments (name, code) VALUES
    ('IT Team HO', 'IT'),
    ('Sales Team', 'SALES'),
    ('Designer', 'DES'),
    ('HR', 'HR'),
    ('Finance', 'FIN')
    ON CONFLICT DO NOTHING
  `);

    // Insert branches
    await client.query(`
    INSERT INTO branches (name) VALUES
    ('Coimbatore HO'),
    ('Chennai Pallavaram Branch'),
    ('Bangalore Branch'),
    ('Mumbai Branch')
    ON CONFLICT DO NOTHING
  `);

    // Insert sample employees
    await client.query(`
    INSERT INTO employees (employee_code, ext_employee_id, employee_name, department, designation, branch, status, gender, is_head_of_department, created_by) VALUES
    ('EMPC001', 'EMPC001', 'Elanchezhian S', 'IT Team HO', 'Head', 'Coimbatore HO', 'InActive', 'Male', true, 'I0001'),
    ('EMPC002', 'EMPC002', 'Aravith', 'IT Team HO', 'Asst. Manager IT', 'Coimbatore HO', 'Active', 'Male', false, 'I0001'),
    ('EMPC003', 'EMPC003', 'Vignesh', 'IT Team HO', 'Asst. Manager IT', 'Coimbatore HO', 'Active', 'Male', false, 'I0001'),
    ('EMPC004', 'EMPC004', 'Swarna malika', 'Sales Team', 'Junior Sales Person', 'Chennai Pallavaram Branch', 'Active', 'Female', false, 'I0001'),
    ('EMPC005', 'EMPC005', 'Jaymurugan', 'Designer', 'Head', 'Chennai Pallavaram Branch', 'Active', 'Male', false, 'USER004'),
    ('EMPC006', 'EMPC006', 'Arikesava pandiyan', 'IT Team HO', 'Head', 'Coimbatore HO', 'Active', 'Male', false, 'USER004'),
    ('EMPC007', 'EMPC007', 'Janani', 'IT Team HO', 'Head', 'Chennai Pallavaram Branch', 'Active', 'Female', false, 'USER001'),
    ('EMPC008', 'EMPC008', 'Kamalosh', 'Designer', 'Senior Design Person', 'Coimbatore HO', 'Active', 'Male', false, 'USER004')
    ON CONFLICT (employee_code) DO NOTHING
  `);

    console.log('Initial data seeded');
}

// Helper function to query the database
export async function query(text: string, params?: any[]): Promise<any> {
    if (!isDbConnected) {
        throw new Error('Database not connected');
    }

    const start = Date.now();
    try {
        const res = await pool.query(text, params);
        const duration = Date.now() - start;
        console.log('Executed query', { text: text.substring(0, 50), duration, rows: res.rowCount });
        return res;
    } catch (err) {
        console.error('Query error:', err);
        throw err;
    }
}

// Mock data for when database is not available
export const mockEmployees = [
    {
        id: '1',
        employee_code: 'EMPC001',
        ext_employee_id: 'EMPC001',
        employee_name: 'Elanchezhian S',
        department: 'IT Team HO',
        designation: 'Head',
        branch: 'Coimbatore HO',
        status: 'InActive',
        gender: 'Male',
        report_manager: null,
        is_head_of_department: true,
        created_at: new Date('2025-11-04'),
        created_by: 'I0001'
    },
    {
        id: '2',
        employee_code: 'EMPC002',
        ext_employee_id: 'EMPC002',
        employee_name: 'Aravith',
        department: 'IT Team HO',
        designation: 'Asst. Manager IT',
        branch: 'Coimbatore HO',
        status: 'Active',
        gender: 'Male',
        report_manager: null,
        is_head_of_department: false,
        created_at: new Date('2025-11-04'),
        created_by: 'I0001'
    },
    {
        id: '3',
        employee_code: 'EMPC003',
        ext_employee_id: 'EMPC003',
        employee_name: 'Vignesh',
        department: 'IT Team HO',
        designation: 'Asst. Manager IT',
        branch: 'Coimbatore HO',
        status: 'Active',
        gender: 'Male',
        report_manager: null,
        is_head_of_department: false,
        created_at: new Date('2025-11-04'),
        created_by: 'I0001'
    },
    {
        id: '4',
        employee_code: 'EMPC006',
        ext_employee_id: 'EMPC006',
        employee_name: 'Arikesava pandiyan',
        department: 'IT Team HO',
        designation: 'Head',
        branch: 'Coimbatore HO',
        status: 'Active',
        gender: 'Male',
        report_manager: null,
        is_head_of_department: false,
        created_at: new Date('2025-11-10'),
        created_by: 'USER004'
    },
    {
        id: '5',
        employee_code: 'EMPC007',
        ext_employee_id: 'EMPC007',
        employee_name: 'Janani',
        department: 'IT Team HO',
        designation: 'Head',
        branch: 'Chennai Pallavaram Branch',
        status: 'Active',
        gender: 'Female',
        report_manager: null,
        is_head_of_department: false,
        created_at: new Date('2025-11-11'),
        created_by: 'USER001'
    },
    {
        id: '6',
        employee_code: 'EMPC004',
        ext_employee_id: 'EMPC004',
        employee_name: 'Swarna malika',
        department: 'Sales Team',
        designation: 'Junior Sales Person',
        branch: 'Chennai Pallavaram Branch',
        status: 'Active',
        gender: 'Female',
        report_manager: null,
        is_head_of_department: false,
        created_at: new Date('2025-11-04'),
        created_by: 'I0001'
    },
    {
        id: '7',
        employee_code: 'EMPC005',
        ext_employee_id: 'EMPC005',
        employee_name: 'Jaymurugan',
        department: 'Designer',
        designation: 'Head',
        branch: 'Chennai Pallavaram Branch',
        status: 'Active',
        gender: 'Male',
        report_manager: null,
        is_head_of_department: false,
        created_at: new Date('2025-11-10'),
        created_by: 'USER004'
    },
    {
        id: '8',
        employee_code: 'EMPC008',
        ext_employee_id: 'EMPC008',
        employee_name: 'Kamalosh',
        department: 'Designer',
        designation: 'Senior Design Person',
        branch: 'Coimbatore HO',
        status: 'Active',
        gender: 'Male',
        report_manager: null,
        is_head_of_department: false,
        created_at: new Date('2025-11-13'),
        created_by: 'USER004'
    }
];

export const mockDepartments = [
    { id: '1', name: 'IT Team HO', code: 'IT' },
    { id: '2', name: 'Sales Team', code: 'SALES' },
    { id: '3', name: 'Designer', code: 'DES' },
    { id: '4', name: 'HR', code: 'HR' },
    { id: '5', name: 'Finance', code: 'FIN' }
];

export const mockBranches = [
    { id: '1', name: 'Coimbatore HO' },
    { id: '2', name: 'Chennai Pallavaram Branch' },
    { id: '3', name: 'Bangalore Branch' },
    { id: '4', name: 'Mumbai Branch' }
];
