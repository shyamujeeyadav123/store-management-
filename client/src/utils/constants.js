export const ROLES = {
  SYSTEM_ADMIN: "SYSTEM_ADMIN",
  NORMAL_USER: "NORMAL_USER",
  STORE_OWNER: "STORE_OWNER",
};

export const ROLE_LABELS = {
  SYSTEM_ADMIN: "System Admin",
  NORMAL_USER: "Normal User",
  STORE_OWNER: "Store Owner",
};

export const TOKEN_KEY = "srp_token";
export const USER_KEY = "srp_user";

/**
 * Default landing route per role after login.
 */
export const ROLE_HOME = {
  SYSTEM_ADMIN: "/admin/dashboard",
  NORMAL_USER: "/stores",
  STORE_OWNER: "/owner/dashboard",
};
