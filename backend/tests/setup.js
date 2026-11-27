import mongoose from 'mongoose';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';

  if (!process.env.MONGO_TEST_URI) {
    throw new Error('MONGO_TEST_URI was not set by the Jest global setup');
  }

  await mongoose.connect(process.env.MONGO_TEST_URI, {
    maxPoolSize: 5,
  });
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({})),
  );
});

afterAll(async () => {
  await mongoose.disconnect();
});
