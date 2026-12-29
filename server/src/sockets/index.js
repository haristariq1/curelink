import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { findUserByToken } from '../utils/token.js';

let io = null;

const roomName = (doctorId, date) => `queue:${doctorId}:${date}`;

export function startSockets(httpServer) {
  io = new Server(httpServer, { cors: { origin: env.allowedOrigins } });

  io.use(async (socket, next) => {
    const user = await findUserByToken(socket.handshake.auth?.token).catch(() => null);
    next(user ? undefined : new Error('Please log in.'));
  });

  io.on('connection', (socket) => {
    socket.on('queue:join', ({ doctorId, date } = {}) => socket.join(roomName(doctorId, date)));
    socket.on('queue:leave', ({ doctorId, date } = {}) => socket.leave(roomName(doctorId, date)));
  });
  return io;
}

// Sends only "something changed". Each browser then asks the API for what it is
// allowed to see, so no patient details ever pass through a shared room.
export function emitQueueUpdated(doctorId, date) {
  io?.to(roomName(doctorId, date)).emit('queue:updated', { doctorId, date });
}
