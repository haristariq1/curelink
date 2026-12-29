import { Router } from 'express';
import { ROLES } from '../config/constants.js';
import { getReport } from '../controllers/reportController.js';
import { allowRoles, requireLogin } from '../middleware/auth.js';
import { validateQuery } from '../middleware/validate.js';
import { reportQuery } from '../validators/clinicValidators.js';

export const reportRoutes = Router();

reportRoutes.get('/', requireLogin, allowRoles(ROLES.ADMIN), validateQuery(reportQuery), getReport);
