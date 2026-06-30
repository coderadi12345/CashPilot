import AuditLog from '../models/AuditLog.js';

export const createAuditLog = async (userId, userName, action) => {
  try {
    await AuditLog.create({
      user: userId,
      userName,
      action,
    });
  } catch (error) {
    console.error('Audit log error:', error.message);
  }
};
