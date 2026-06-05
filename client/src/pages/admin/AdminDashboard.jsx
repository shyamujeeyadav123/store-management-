import { useEffect, useState } from "react";
import { Grid, Card, CardContent, Typography, Box, Avatar } from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import StoreIcon from "@mui/icons-material/Store";
import StarIcon from "@mui/icons-material/Star";
import { adminApi } from "../../api/services.js";
import { useToast } from "../../context/ToastContext.jsx";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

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

const AdminDashboard = () => {
  const { showError } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .dashboard()
      .then(setStats)
      .catch((err) => showError(err.message))
      .finally(() => setLoading(false));
  }, [showError]);

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;
  if (!stats) return null;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Admin Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Overview of platform activity
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            label="Total Users"
            value={stats.totalUsers}
            icon={<PeopleIcon />}
            color="primary.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            label="Total Stores"
            value={stats.totalStores}
            icon={<StoreIcon />}
            color="secondary.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            label="Total Ratings"
            value={stats.totalRatings}
            icon={<StarIcon />}
            color="#f59e0b"
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboard;
