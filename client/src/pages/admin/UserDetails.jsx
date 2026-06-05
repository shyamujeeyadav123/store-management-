import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Button,
  Divider,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { adminApi } from "../../api/services.js";
import { useToast } from "../../context/ToastContext.jsx";
import { ROLES, ROLE_LABELS } from "../../utils/constants.js";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";
import RatingStars from "../../components/RatingStars.jsx";

const Field = ({ label, value }) => (
  <Grid item xs={12} sm={6}>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body1">{value || "-"}</Typography>
  </Grid>
);

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showError } = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getUser(id)
      .then(setUser)
      .catch((err) => showError(err.message))
      .finally(() => setLoading(false));
  }, [id, showError]);

  if (loading) return <LoadingSpinner message="Loading user..." />;
  if (!user) return null;

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/admin/users")} sx={{ mb: 2 }}>
        Back to Users
      </Button>
      <Typography variant="h4" gutterBottom>
        User Details
      </Typography>
      <Card>
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
            <Typography variant="h5">{user.name}</Typography>
            <Chip label={ROLE_LABELS[user.role] || user.role} color="primary" />
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Field label="Email" value={user.email} />
            <Field label="Address" value={user.address} />
            <Field label="User ID" value={user.id} />
            <Field
              label="Member Since"
              value={user.created_at ? new Date(user.created_at).toLocaleDateString() : "-"}
            />
          </Grid>

          {user.role === ROLES.STORE_OWNER && user.store && (
            <>
              <Divider sx={{ my: 3 }} />
              <Typography variant="h6" gutterBottom>
                Owned Store
              </Typography>
              <Grid container spacing={2} alignItems="center">
                <Field label="Store Name" value={user.store.name} />
                <Field label="Store Email" value={user.store.email} />
                <Grid item xs={12} sm={6}>
                  <Typography variant="caption" color="text.secondary">
                    Average Rating
                  </Typography>
                  <RatingStars value={user.store.averageRating || 0} readOnly />
                </Grid>
              </Grid>
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default UserDetails;
