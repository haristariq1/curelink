import { Router } from 'express';
import { ROLES } from '../config/constants.js';
import * as controller from '../controllers/departmentController.js';
import { allowRoles, requireLogin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { departmentBody } from '../validators/clinicValidators.js';

export const departmentRoutes = Router();

departmentRoutes.get('/', controller.listDepartments);

// Everything below is for admins only.
departmentRoutes.use(requireLogin, allowRoles(ROLES.ADMIN));
departmentRoutes.post('/', validateBody(departmentBody), controller.createDepartment);
departmentRoutes.put('/:id', validateBody(departmentBody), controller.updateDepartment);
departmentRoutes.delete('/:id', controller.deleteDepartment);
