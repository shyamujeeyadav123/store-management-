import { PAGINATION } from "./constants.js";

/**
 * Parse pagination params from a query object.
 */
export const parsePagination = (query = {}) => {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);

  if (Number.isNaN(page) || page < 1) page = PAGINATION.DEFAULT_PAGE;
  if (Number.isNaN(limit) || limit < 1) limit = PAGINATION.DEFAULT_LIMIT;
  if (limit > PAGINATION.MAX_LIMIT) limit = PAGINATION.MAX_LIMIT;

  return { page, limit, offset: (page - 1) * limit };
};

/**
 * Resolve a safe sort order tuple [field, direction].
 */
export const parseSort = (query = {}, allowedFields = [], defaultField = "created_at") => {
  const field = allowedFields.includes(query.sortBy) ? query.sortBy : defaultField;
  const order = String(query.order).toLowerCase() === "desc" ? "DESC" : "ASC";
  return [field, order];
};
