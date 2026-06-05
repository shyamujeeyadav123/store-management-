import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Divider,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { adminApi } from "../../api/services.js";
import { useToast } from "../../context/ToastContext.jsx";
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

const StoreDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showError } = useToast();
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getStore(id)
      .then(setStore)
      .catch((err) => showError(err.message))
      .finally(() => setLoading(false));
  }, [id, showError]);

  if (loading) return <LoadingSpinner message="Loading store..." />;
  if (!store) return null;

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/admin/stores")} sx={{ mb: 2 }}>
        Back to Stores
      </Button>
      <Typography variant="h4" gutterBottom>
        Store Details
      </Typography>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            {store.name}
          </Typography>
          <Box sx={{ mb: 2 }}>
            <RatingStars value={store.averageRating || 0} readOnly />
            <Typography variant="caption" color="text.secondary">
              Based on {store.totalRatings || 0} rating(s)
            </Typography>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Field label="Email" value={store.email} />
            <Field label="Address" value={store.address} />
            <Field label="Owner" value={store.owner?.name} />
            <Field label="Owner Email" value={store.owner?.email} />
          </Grid>
        </CardContent>
      </Card>

      <Typography variant="h6" gutterBottom>
        Ratings ({store.ratings?.length || 0})
      </Typography>
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Rating</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {store.ratings?.length ? (
                store.ratings.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.user?.name}</TableCell>
                    <TableCell>{r.user?.email}</TableCell>
                    <TableCell>
                      <RatingStars value={r.rating} readOnly size="small" />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                    No ratings yet
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};

export default StoreDetails;
