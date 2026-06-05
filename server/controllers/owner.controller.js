import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import * as ownerService from "../services/owner.service.js";

export const dashboard = asyncHandler(async (req, res) => {
  const data = await ownerService.getOwnerDashboard(req.user.id);
  sendSuccess(res, { message: "Owner dashboard", data });
});
