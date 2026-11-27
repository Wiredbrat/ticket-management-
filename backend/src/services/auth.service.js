import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import { ROLES } from '../config/constants/roles.js';
import { User } from '../models/User.js';
import { conflict, unauthorized } from '../utils/AppError.js';

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );
}

export const authService = {
  async register({ name, email, password }) {
    const existing = await User.findOne({ email });
    if (existing) throw conflict('An account with this email already exists');

    const hashedPassword = await User.hashPassword(password);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: ROLES.USER, // Hard-coded: never read a role from the request.
    });

    return { user: user.toJSON(), token: signToken(user) };
  },

  async login({ email, password }) {
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw unauthorized('Invalid email or password');
    }

    return { user: user.toJSON(), token: signToken(user) };
  },

  me(user) {
    return user.toJSON();
  },

  logout() {
    return { message: 'Signed out successfully' };
  },
};
