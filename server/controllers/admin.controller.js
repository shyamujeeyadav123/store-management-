import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess, buildPagination } from "../utils/apiResponse.js";
import * as adminService from "../services/admin.service.js";

export const dashboard = asyncHandler(async (req, res) => {
  const stats = await adminService.getDashboardStats();
  sendSuccess(res, { message: "Dashboard statistics", data: stats });
});

export const createUser = asyncHandler(async (req, res) => {
  const user = await adminService.createUser(req.body);
  sendSuccess(res, { statusCode: 201, message: "User created", data: { user } });
});

export const createStore = asyncHandler(async (req, res) => {
  const store = await adminService.createStore(req.body);
  sendSuccess(res, { statusCode: 201, message: "Store created", data: { store } });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { count, rows, page, limit } = await adminService.listUsers(req.query);
  sendSuccess(res, {
    message: "Users list",
    data: { users: rows, pagination: buildPagination({ count, page, limit }) },
  });
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await adminService.getUserById(req.params.id);
  sendSuccess(res, { message: "User details", data: { user } });
});

export const listStores = asyncHandler(async (req, res) => {
  const { count, rows, page, limit } = await adminService.listStores(req.query);
  sendSuccess(res, {
    message: "Stores list",
    data: { stores: rows, pagination: buildPagination({ count, page, limit }) },
  });
});

export const getStore = asyncHandler(async (req, res) => {
  const store = await adminService.getStoreById(req.params.id);
  sendSuccess(res, { message: "Store details", data: { store } });
});
