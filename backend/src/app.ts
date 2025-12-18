import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { employeeRoutes } from './routes/employee.routes';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/employees', employeeRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Backend is running' });
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
