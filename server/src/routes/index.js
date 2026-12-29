import { Router } from 'express';
import { appointmentRoutes } from './appointmentRoutes.js';
import { authRoutes } from './authRoutes.js';
import { departmentRoutes } from './departmentRoutes.js';
import { doctorRoutes } from './doctorRoutes.js';
import { recordRoutes } from './recordRoutes.js';
import { reportRoutes } from './reportRoutes.js';

export const apiRoutes = Router();

apiRoutes.get('/health', (req, res) => res.json({ status: 'ok' }));
apiRoutes.use('/auth', authRoutes);
apiRoutes.use('/departments', departmentRoutes);
apiRoutes.use('/doctors', doctorRoutes);
apiRoutes.use('/appointments', appointmentRoutes);
apiRoutes.use('/records', recordRoutes);
apiRoutes.use('/reports', reportRoutes);
