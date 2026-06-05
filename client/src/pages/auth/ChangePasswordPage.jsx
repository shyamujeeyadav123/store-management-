import { useState } from "react";
import { useForm } from "react-hook-form";
import { Card, CardContent, TextField, Button, Box, Typography, Container } from "@mui/material";
import { authApi } from "../../api/services.js";
import { useToast } from "../../context/ToastContext.jsx";
import { passwordRules } from "../../utils/validators.js";

const ChangePasswordPage = () => {
  const { showSuccess, showError } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const newPassword = watch("newPassword");

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      showSuccess("Password changed successfully");
      reset();
    } catch (err) {
      showError(err.message || "Failed to change password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="sm" disableGutters>
      <Typography variant="h4" gutterBottom>
        Change Password
      </Typography>
      <Card>
        <CardContent>
          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <TextField
              label="Current Password"
              type="password"
              fullWidth
              margin="normal"
              error={Boolean(errors.currentPassword)}
              helperText={errors.currentPassword?.message}
              {...register("currentPassword", { required: "Current password is required" })}
            />
            <TextField
              label="New Password"
              type="password"
              fullWidth
              margin="normal"
              error={Boolean(errors.newPassword)}
              helperText={
                errors.newPassword?.message ||
                "8-16 chars, 1 uppercase letter, 1 special character"
              }
              {...register("newPassword", passwordRules)}
            />
            <TextField
              label="Confirm New Password"
              type="password"
              fullWidth
              margin="normal"
              error={Boolean(errors.confirmPassword)}
              helperText={errors.confirmPassword?.message}
              {...register("confirmPassword", {
                required: "Please confirm your new password",
                validate: (v) => v === newPassword || "Passwords do not match",
              })}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              sx={{ mt: 3 }}
              disabled={submitting}
            >
              {submitting ? "Updating..." : "Update Password"}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default ChangePasswordPage;
