import 'dotenv/config';

import { connectDB, disconnectDB } from '../src/db/connection.js';
import { ROLES } from '../src/config/constants/roles.js';
import { User } from '../src/models/User.js';
import { logger } from '../src/utils/logger.js';

async function seedAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error(
      'ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be set before running seed:admin',
    );
  }
  if (ADMIN_PASSWORD.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long');
  }

  await connectDB();

  const email = ADMIN_EMAIL.trim().toLowerCase();
  const password = await User.hashPassword(ADMIN_PASSWORD);

  const admin = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        name: ADMIN_NAME.trim(),
        role: ROLES.ADMIN,
        password,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true },
  );

  logger.info(`Admin ready: ${admin.email} (${admin.role})`);
  await disconnectDB();
}

seedAdmin().catch(async (error) => {
  logger.error('Admin seed failed', error.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
