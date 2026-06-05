import { Rating, Box, Typography } from "@mui/material";

const RatingStars = ({ value, onChange, readOnly = false, showValue = true, size = "medium" }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
    <Rating
      value={Number(value) || 0}
      max={5}
      readOnly={readOnly}
      size={size}
      onChange={(_e, newValue) => onChange && onChange(newValue)}
    />
    {showValue && (
      <Typography variant="body2" color="text.secondary">
        {value ? Number(value).toFixed(1) : "No rating"}
      </Typography>
    )}
  </Box>
);

export default RatingStars;
