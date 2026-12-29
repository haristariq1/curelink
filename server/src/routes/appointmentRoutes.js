import { Router } from 'express';
import { ROLES } from '../config/constants.js';
import * as controller from '../controllers/appointmentController.js';
import { saveRecord } from '../controllers/recordController.js';
import { allowRoles, requireLogin } from '../middleware/auth.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import {
  bookBody,
  listQuery,
  recordBody,
  rescheduleBody,
  statusBody,
} from '../validators/appointmentValidators.js';

const { PATIENT, DOCTOR, ADMIN } = ROLES;

export const appointmentRoutes = Router();
appointmentRoutes.use(requireLogin);

appointmentRoutes.get('/', validateQuery(listQuery), controller.listAppointments);
appointmentRoutes.post('/', allowRoles(PATIENT), validateBody(bookBody), controller.bookAppointment);
appointmentRoutes.get('/:id', controller.getAppointment);
appointmentRoutes.get('/:id/queue', controller.getQueueStatus);

appointmentRoutes.patch(
  '/:id/reschedule',
  allowRoles(PATIENT, ADMIN),
  validateBody(rescheduleBody),
  controller.rescheduleAppointment,
);
appointmentRoutes.patch('/:id/cancel', allowRoles(PATIENT, ADMIN), controller.cancelAppointment);
appointmentRoutes.patch(
  '/:id/status',
  allowRoles(DOCTOR, ADMIN),
  validateBody(statusBody),
  controller.changeStatus,
);
appointmentRoutes.put('/:id/record', allowRoles(DOCTOR), validateBody(recordBody), saveRecord);
