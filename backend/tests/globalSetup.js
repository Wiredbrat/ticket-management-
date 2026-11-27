import { MongoMemoryServer } from 'mongodb-memory-server';

export default async function globalSetup() {
  // mongodb-memory-server cannot detect the distro inside some sandboxed
  // runtimes (e.g. Flatpak). Force a known binary build for tests only.
  if (!process.env.MONGOMS_DISTRO) {
    process.env.MONGOMS_DISTRO = 'ubuntu-22.04';
  }

  // One shared in-memory MongoDB for the whole Jest run. Starting a separate
  // mongod per suite is fragile when suites are executed back-to-back.
  const mongoServer = await MongoMemoryServer.create();

  process.env.MONGO_TEST_URI = mongoServer.getUri('helpdesk-test');
  globalThis.__MONGO_TEST_SERVER__ = mongoServer;
}
