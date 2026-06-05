import { User } from "../models/index.js";
import ApiError from "../utils/ApiError.js";
import { signToken } from "../utils/jwt.js";
import { ROLES } from "../utils/constants.js";

const buildAuthResponse = (user) => ({
  token: signToken({ id: user.id, email: user.email, role: user.role }),
  user: user.toSafeJSON(),
});

export const registerUser = async ({ name, email, password, address }) => {
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw ApiError.conflict("Email is already registered");
  }

  const user = await User.create({
    name,
    email,
    password,
    address,
    role: ROLES.NORMAL_USER,
  });

  return buildAuthResponse(user);
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  return buildAuthResponse(user);
};

export const changePassword = async (user, { currentPassword, newPassword }) => {
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw ApiError.badRequest("Current password is incorrect");
  }

  user.password = newPassword;
  await user.save();
  return true;
};
