import request from 'supertest';

import app from '../src/app.js';
import { ROLES } from '../src/config/constants/roles.js';
import { User } from '../src/models/User.js';

export const api = request;

export async function registerUser({
  name = 'Test User',
  email = 'user@example.com',
  password = 'Password@123',
  role = undefined,
} = {}) {
  const agent = request.agent(app);
  const payload = { name, email, password };
  if (role) payload.role = role;

  const response = await agent.post('/api/v1/auth/register').send(payload);
  return { agent, response, user: response.body?.data?.user };
}

export async function loginUser(email, password) {
  const agent = request.agent(app);
  const response = await agent.post('/api/v1/auth/login').send({ email, password });
  return { agent, response, user: response.body?.data?.user };
}

export async function makeAdmin(email) {
  await User.findOneAndUpdate({ email }, { $set: { role: ROLES.ADMIN } });
}

export async function createTicket(agent, overrides = {}) {
  const response = await agent.post('/api/v1/tickets').send({
    title: 'Login button is not working',
    description: 'The login button does nothing after entering valid credentials.',
    category: 'Technical Issue',
    ...overrides,
  });
  return { response, ticket: response.body?.data?.ticket };
}
