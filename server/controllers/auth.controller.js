import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import * as authService from "../services/auth.service.js";

export const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: "Registration successful",
    data: result,
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);
  sendSuccess(res, { message: "Login successful", data: result });
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user, req.body);
  sendSuccess(res, { message: "Password changed successfully" });
});

export const me = asyncHandler(async (req, res) => {
  sendSuccess(res, { message: "Current user", data: { user: req.user.toSafeJSON() } });
});

export const logout = asyncHandler(async (req, res) => {
  // JWT is stateless; the client simply discards the token.
  sendSuccess(res, { message: "Logout successful" });
});
