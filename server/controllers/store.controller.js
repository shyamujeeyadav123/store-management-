import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess, buildPagination } from "../utils/apiResponse.js";
import * as storeService from "../services/store.service.js";

export const listStores = asyncHandler(async (req, res) => {
  const { count, rows, page, limit } = await storeService.listStoresForUser(
    req.query,
    req.user.id
  );
  sendSuccess(res, {
    message: "Stores list",
    data: { stores: rows, pagination: buildPagination({ count, page, limit }) },
  });
});
