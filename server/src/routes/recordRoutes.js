import { Router } from 'express';
import { ROLES } from '../config/constants.js';
import { getPatientHistory, listMyRecords } from '../controllers/recordController.js';
import { allowRoles, requireLogin } from '../middleware/auth.js';

export const recordRoutes = Router();

recordRoutes.get('/mine', requireLogin, allowRoles(ROLES.PATIENT), listMyRecords);
recordRoutes.get('/patient/:id', requireLogin, allowRoles(ROLES.DOCTOR), getPatientHistory);
