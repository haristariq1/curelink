// Creates the first admin from ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD.
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { ROLES } from '../config/constants.js';
import { User } from '../models/User.js';
import { email, name, password } from '../validators/common.js';

try {
  await connectDatabase();
  const admin = await User.create({
    name: name.parse(process.env.ADMIN_NAME),
    email: email.parse(process.env.ADMIN_EMAIL),
    password: password.parse(process.env.ADMIN_PASSWORD),
    role: ROLES.ADMIN,
  });
  console.log(`Admin created: ${admin.email}`);
} catch (error) {
  console.error('Admin was not created. Check ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD.');
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
