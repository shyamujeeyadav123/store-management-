import ApiError from "../utils/ApiError.js";

/**
 * Restrict a route to one or more roles.
 * Usage: authorize(ROLES.SYSTEM_ADMIN, ROLES.STORE_OWNER)
 */
export const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized("Authentication required"));
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(ApiError.forbidden("You do not have permission to perform this action"));
  }
  return next();
};
