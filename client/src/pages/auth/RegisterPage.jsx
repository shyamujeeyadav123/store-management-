import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { TextField, Button, Box, Link, Typography } from "@mui/material";
import AuthLayout from "../../layouts/AuthLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { ROLE_HOME } from "../../utils/constants.js";
import { nameRules, emailRules, addressRules, passwordRules } from "../../utils/validators.js";

const RegisterPage = () => {
  const { register: registerUser } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { name: "", email: "", address: "", password: "" } });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const user = await registerUser(values);
      showSuccess("Registration successful!");
      navigate(ROLE_HOME[user.role] || "/", { replace: true });
    } catch (err) {
      showError(err.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Create Account" subtitle="Join the Store Rating Platform">
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          label="Full Name"
          fullWidth
          margin="normal"
          error={Boolean(errors.name)}
          helperText={errors.name?.message || "Between 20 and 60 characters"}
          {...register("name", nameRules)}
        />
        <TextField
          label="Email"
          fullWidth
          margin="normal"
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
          {...register("email", emailRules)}
        />
        <TextField
          label="Address"
          fullWidth
          multiline
          minRows={2}
          margin="normal"
          error={Boolean(errors.address)}
          helperText={errors.address?.message || "Optional, max 400 characters"}
          {...register("address", addressRules)}
        />
        <TextField
          label="Password"
          type="password"
          fullWidth
          margin="normal"
          error={Boolean(errors.password)}
          helperText={
            errors.password?.message ||
            "8-16 chars, 1 uppercase letter, 1 special character"
          }
          {...register("password", passwordRules)}
        />
        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          sx={{ mt: 3 }}
          disabled={submitting}
        >
          {submitting ? "Creating account..." : "Register"}
        </Button>
        <Typography variant="body2" align="center" sx={{ mt: 2 }}>
          Already have an account?{" "}
          <Link component={RouterLink} to="/login">
            Sign In
          </Link>
        </Typography>
      </Box>
    </AuthLayout>
  );
};

export default RegisterPage;
