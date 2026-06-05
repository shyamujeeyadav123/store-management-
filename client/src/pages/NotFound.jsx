import { Box, Typography, Button } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

const NotFound = () => (
  <Box
    sx={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 2,
      p: 3,
    }}
  >
    <Typography variant="h2" color="primary">
      404
    </Typography>
    <Typography variant="h6">Page not found</Typography>
    <Button component={RouterLink} to="/" variant="contained">
      Go Home
    </Button>
  </Box>
);

export default NotFound;
