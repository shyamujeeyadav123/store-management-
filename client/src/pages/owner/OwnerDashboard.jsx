import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Avatar,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
} from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import PeopleIcon from "@mui/icons-material/People";
import StoreIcon from "@mui/icons-material/Store";
import { ownerApi } from "../../api/services.js";
import { useToast } from "../../context/ToastContext.jsx";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";
import RatingStars from "../../components/RatingStars.jsx";

const StatCard = ({ label, value, icon, color }) => (
  <Card sx={{ height: "100%" }}>
    <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
      <Avatar sx={{ bgcolor: color, width: 56, height: 56 }}>{icon}</Avatar>
      <Box>
        <Typography variant="h4">{value}</Typography>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      </Box>
    </CardContent>
  </Card>
);

const OwnerDashboard = () => {
  const { showError } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ownerApi
      .dashboard()
      .then(setData)
      .catch((err) => showError(err.message))
      .finally(() => setLoading(false));
  }, [showError]);

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;
  if (!data) return null;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Store Owner Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {data.store?.name} — {data.store?.address}
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            label="Average Rating"
            value={data.averageRating?.toFixed(1) ?? "0.0"}
            icon={<StarIcon />}
            color="#f59e0b"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            label="Total Ratings"
            value={data.totalRatings ?? 0}
            icon={<PeopleIcon />}
            color="primary.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard label="Store" value={data.store?.name} icon={<StoreIcon />} color="secondary.main" />
        </Grid>
      </Grid>

      <Typography variant="h6" gutterBottom>
        Users Who Rated Your Store
      </Typography>
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Rating</TableCell>
                <TableCell>Rated On</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.ratedUsers?.length ? (
                data.ratedUsers.map((u) => (
                  <TableRow key={u.userId}>
                    <TableCell>{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <RatingStars value={u.rating} readOnly size="small" />
                    </TableCell>
                    <TableCell>
                      {u.ratedAt ? new Date(u.ratedAt).toLocaleDateString() : "-"}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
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

export default OwnerDashboard;
