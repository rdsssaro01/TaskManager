import { Router } from 'express';
import { EmployeeController } from '../controllers/employee.controller';

const router = Router();
const controller = new EmployeeController();

router.get('/', controller.getAll);
router.get('/:id', controller.getOne);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);
router.get('/generate/code', controller.generateCode);

export const employeeRoutes = router;
