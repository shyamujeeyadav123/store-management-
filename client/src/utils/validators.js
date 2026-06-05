/**
 * React Hook Form validation rules mirroring the backend constraints.
 */
export const nameRules = {
  required: "Name is required",
  minLength: { value: 20, message: "Name must be at least 20 characters" },
  maxLength: { value: 60, message: "Name must be at most 60 characters" },
};

export const emailRules = {
  required: "Email is required",
  pattern: {
    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: "Enter a valid email address",
  },
};

export const addressRules = {
  maxLength: { value: 400, message: "Address must be at most 400 characters" },
};

export const passwordRules = {
  required: "Password is required",
  minLength: { value: 8, message: "Password must be at least 8 characters" },
  maxLength: { value: 16, message: "Password must be at most 16 characters" },
  validate: {
    uppercase: (v) => /[A-Z]/.test(v) || "Must contain an uppercase letter",
    special: (v) =>
      /[!@#$%^&*(),.?":{}|<>_\-\[\]\\;'/`~+=]/.test(v) ||
      "Must contain a special character",
  },
};

export const requiredRule = (label) => ({ required: `${label} is required` });
