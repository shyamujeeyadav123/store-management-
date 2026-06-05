import { Box, Container, Paper, Typography } from "@mui/material";
import StorefrontIcon from "@mui/icons-material/Storefront";

const AuthLayout = ({ title, subtitle, children }) => (
  <Box
    sx={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      background: "linear-gradient(135deg, #1f6feb 0%, #7c3aed 100%)",
      py: 4,
    }}
  >
    <Container maxWidth="sm">
      <Paper elevation={6} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 3 }}>
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <StorefrontIcon color="primary" sx={{ fontSize: 48 }} />
          <Typography variant="h4" sx={{ mt: 1 }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        {children}
      </Paper>
    </Container>
  </Box>
);

export default AuthLayout;
