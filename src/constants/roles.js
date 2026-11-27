export const ROLES = {
  USER: 'USER',
  ADMIN: 'ADMIN',
};

export const ROLE_LABELS = {
  USER: 'User',
  ADMIN: 'Administrator',
};

export const ROLE_HOME = {
  USER: '/user/dashboard',
  ADMIN: '/admin/dashboard',
};

export const homePathForRole = (role) => ROLE_HOME[role] || ROLE_HOME.USER;
