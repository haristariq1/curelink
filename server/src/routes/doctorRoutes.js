import { Router } from 'express';
import { ROLES } from '../config/constants.js';
import * as controller from '../controllers/doctorController.js';
import { allowRoles, requireLogin } from '../middleware/auth.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import {
  createDoctorBody,
  doctorSearchQuery,
  slotsQuery,
  updateDoctorBody,
} from '../validators/clinicValidators.js';

export const doctorRoutes = Router();
const adminOnly = [requireLogin, allowRoles(ROLES.ADMIN)];

// "/all" must come before "/:id".
doctorRoutes.get('/all', adminOnly, controller.listAllDoctors);

doctorRoutes.get('/', validateQuery(doctorSearchQuery), controller.searchDoctors);
doctorRoutes.get('/:id', controller.getDoctor);
doctorRoutes.get('/:id/slots', validateQuery(slotsQuery), controller.getDoctorSlots);

doctorRoutes.post('/', adminOnly, validateBody(createDoctorBody), controller.createDoctor);
doctorRoutes.put('/:id', adminOnly, validateBody(updateDoctorBody), controller.updateDoctor);
doctorRoutes.delete('/:id', adminOnly, controller.removeDoctor);
doctorRoutes.post('/:id/restore', adminOnly, controller.restoreDoctor);
