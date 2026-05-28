// src/utils/roles.js
export const USER_ROLE = 'User';
export const ADMIN_ROLES = ['Administrator', 'Editor', 'Moderator'];

export const isAdminRole = (role) => ADMIN_ROLES.includes(role);