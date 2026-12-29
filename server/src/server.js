import http from 'node:http';
import { app } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { startReminderJob } from './jobs/reminderJob.js';
import { startSockets } from './sockets/index.js';

try {
  await connectDatabase();
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
}

const server = http.createServer(app);
const io = startSockets(server);
const reminderTimer = startReminderJob();

server.listen(env.PORT, () => console.log(`CureLink API is running on port ${env.PORT}`));

async function shutDown() {
  clearInterval(reminderTimer);
  await io.close(); // Also closes the HTTP server.
  await disconnectDatabase();
  process.exit(0);
}
process.on('SIGTERM', shutDown);
process.on('SIGINT', shutDown);
