// Import this before anything else. Each test file gets its own temporary database,
// so the files can run at the same time and never touch your real data.
import path from 'node:path';

const fileName = path.basename(process.argv[1], '.test.js');

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = `mongodb://127.0.0.1:27017/curelink_test_${fileName}_${process.pid}`;
process.env.JWT_SECRET = 'only-used-in-tests-only-used-in-tests';
// Empty values make sure tests never send a real email or SMS.
process.env.SMTP_HOST = '';
process.env.TWILIO_ACCOUNT_SID = '';
