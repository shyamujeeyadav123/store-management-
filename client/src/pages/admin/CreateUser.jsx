import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  MenuItem,
  Grid,
} from "@mui/material";
import { adminApi } from "../../api/services.js";
import { useToast } from "../../context/ToastContext.jsx";
import { ROLES, ROLE_LABELS } from "../../utils/constants.js";
import { nameRules, emailRules, addressRules, passwordRules } from "../../utils/validators.js";

const CreateUser = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { name: "", email: "", address: "", password: "", role: ROLES.NORMAL_USER },
  });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await adminApi.createUser(values);
      showSuccess("User created successfully");
      navigate("/admin/users");
    } catch (err) {
      showError(err.message || "Failed to create user");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Create User
      </Typography>
      <Card sx={{ maxWidth: 700 }}>
        <CardContent>
          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Full Name"
                  fullWidth
                  error={Boolean(errors.name)}
                  helperText={errors.name?.message || "Between 20 and 60 characters"}
                  {...register("name", nameRules)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Email"
                  fullWidth
                  error={Boolean(errors.email)}
                  helperText={errors.email?.message}
                  {...register("email", emailRules)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  label="Role"
                  fullWidth
                  defaultValue={ROLES.NORMAL_USER}
                  error={Boolean(errors.role)}
                  helperText={errors.role?.message}
                  {...register("role", { required: "Role is required" })}
                >
                  {Object.values(ROLES).map((role) => (
                    <MenuItem key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Address"
                  fullWidth
                  multiline
                  minRows={2}
                  error={Boolean(errors.address)}
                  helperText={errors.address?.message || "Optional, max 400 characters"}
                  {...register("address", addressRules)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Password"
                  type="password"
                  fullWidth
                  error={Boolean(errors.password)}
                  helperText={
                    errors.password?.message ||
                    "8-16 chars, 1 uppercase letter, 1 special character"
                  }
                  {...register("password", passwordRules)}
                />
              </Grid>
            </Grid>
            <Box sx={{ mt: 3, display: "flex", gap: 2 }}>
              <Button type="submit" variant="contained" disabled={submitting}>
                {submitting ? "Creating..." : "Create User"}
              </Button>
              <Button variant="outlined" onClick={() => navigate("/admin/users")}>
                Cancel
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CreateUser;
