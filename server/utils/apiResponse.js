/**
 * Standard success envelope used across all controllers.
 */
export const sendSuccess = (res, { statusCode = 200, message = "Success", data = null } = {}) =>
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });

/**
 * Build a pagination metadata object.
 */
export const buildPagination = ({ count, page, limit }) => ({
  totalItems: count,
  totalPages: Math.ceil(count / limit) || 1,
  currentPage: page,
  pageSize: limit,
});
