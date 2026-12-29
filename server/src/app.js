import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { apiRoutes } from './routes/index.js';

export const app = express();

// Render puts one proxy in front of the app. This makes req.ip the visitor's address.
if (env.isProduction) app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: env.allowedOrigins }));
app.use(compression());
app.use(express.json({ limit: '100kb' }));

app.use('/api', apiRoutes);
app.use(notFound);
app.use(errorHandler);
