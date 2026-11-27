export default async function globalTeardown() {
  const mongoServer = globalThis.__MONGO_TEST_SERVER__;

  if (mongoServer) {
    await mongoServer.stop();
    delete globalThis.__MONGO_TEST_SERVER__;
  }
}
