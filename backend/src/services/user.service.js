import { ROLES } from '../config/constants/roles.js';
import { User } from '../models/User.js';

export const userService = {
  async listAdmins() {
    return User.find({ role: ROLES.ADMIN })
      .select('name email role')
      .sort({ name: 1 })
      .lean();
  },

  me(user) {
    return user.toJSON();
  },
};
