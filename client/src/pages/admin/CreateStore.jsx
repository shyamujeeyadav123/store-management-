import { useState, useEffect } from "react";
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
import { ROLES } from "../../utils/constants.js";
import { emailRules, addressRules } from "../../utils/validators.js";

const CreateStore = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [owners, setOwners] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { name: "", email: "", address: "", ownerId: "" } });

  // Load available store owners for assignment.
  useEffect(() => {
    adminApi
      .listUsers({ role: ROLES.STORE_OWNER, limit: 100, sortBy: "name", order: "asc" })
      .then((res) => setOwners(res.users))
      .catch((err) => showError(err.message));
  }, [showError]);

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        name: values.name,
        email: values.email,
        address: values.address,
        ownerId: values.ownerId ? Number(values.ownerId) : null,
      };
      await adminApi.createStore(payload);
      showSuccess("Store created successfully");
      navigate("/admin/stores");
    } catch (err) {
      showError(err.message || "Failed to create store");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Create Store
      </Typography>
      <Card sx={{ maxWidth: 700 }}>
        <CardContent>
          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Store Name"
                  fullWidth
                  error={Boolean(errors.name)}
                  helperText={errors.name?.message}
                  {...register("name", {
                    required: "Store name is required",
                    maxLength: { value: 255, message: "Max 255 characters" },
                  })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Store Email"
                  fullWidth
                  error={Boolean(errors.email)}
                  helperText={errors.email?.message}
                  {...register("email", emailRules)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  label="Owner (optional)"
                  fullWidth
                  defaultValue=""
                  helperText="Assign a store owner"
                  {...register("ownerId")}
                >
                  <MenuItem value="">No owner</MenuItem>
                  {owners.map((owner) => (
                    <MenuItem key={owner.id} value={owner.id}>
                      {owner.name} ({owner.email})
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
            </Grid>
            <Box sx={{ mt: 3, display: "flex", gap: 2 }}>
              <Button type="submit" variant="contained" disabled={submitting}>
                {submitting ? "Creating..." : "Create Store"}
              </Button>
              <Button variant="outlined" onClick={() => navigate("/admin/stores")}>
                Cancel
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CreateStore;
