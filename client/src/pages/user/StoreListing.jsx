import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  InputAdornment,
  Chip,
  Divider,
  TablePagination,
  MenuItem,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { storeApi, ratingApi } from "../../api/services.js";
import { useToast } from "../../context/ToastContext.jsx";
import RatingStars from "../../components/RatingStars.jsx";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";
import useDebounce from "../../hooks/useDebounce.js";

const SORT_OPTIONS = [
  { value: "name|asc", label: "Name (A-Z)" },
  { value: "name|desc", label: "Name (Z-A)" },
];

const StoreListing = () => {
  const { showSuccess, showError } = useToast();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name|asc");
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(9);
  const [data, setData] = useState({ stores: [], pagination: { totalItems: 0 } });
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  const debouncedSearch = useDebounce(search, 400);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const [sortBy, order] = sort.split("|");
      const params = { page: page + 1, limit, sortBy, order };
      if (debouncedSearch) params.search = debouncedSearch;
      const result = await storeApi.list(params);
      setData(result);
    } catch (err) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, limit, sort, debouncedSearch, showError]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleRate = async (store, newValue) => {
    if (!newValue) return;
    setSavingId(store.id);
    try {
      if (store.userRatingId) {
        await ratingApi.update(store.userRatingId, { rating: newValue });
        showSuccess("Rating updated");
      } else {
        await ratingApi.submit({ storeId: store.id, rating: newValue });
        showSuccess("Rating submitted");
      }
      await fetchStores();
    } catch (err) {
      showError(err.message || "Failed to save rating");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Stores
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Browse stores and submit your rating
      </Typography>

      <Card sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={8}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by name or address..."
              value={search}
              onChange={(e) => {
                setPage(0);
                setSearch(e.target.value);
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              select
              fullWidth
              size="small"
              label="Sort by"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              {SORT_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>
      </Card>

      {loading ? (
        <LoadingSpinner message="Loading stores..." />
      ) : data.stores.length === 0 ? (
        <Typography align="center" color="text.secondary" sx={{ py: 6 }}>
          No stores found
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {data.stores.map((store) => (
            <Grid item xs={12} sm={6} md={4} key={store.id}>
              <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" gutterBottom noWrap>
                    {store.name}
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.5, mb: 2, color: "text.secondary" }}>
                    <LocationOnIcon fontSize="small" />
                    <Typography variant="body2">{store.address || "No address"}</Typography>
                  </Box>

                  <Box sx={{ mb: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      Average Rating
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <RatingStars value={store.averageRating} readOnly size="small" showValue={false} />
                      <Chip label={store.averageRating ? store.averageRating.toFixed(1) : "N/A"} size="small" />
                    </Box>
                  </Box>

                  <Divider sx={{ my: 1.5 }} />

                  <Typography variant="caption" color="text.secondary">
                    Your Rating
                  </Typography>
                  <RatingStars
                    value={store.userRating || 0}
                    onChange={(val) => handleRate(store, val)}
                    readOnly={savingId === store.id}
                    showValue={false}
                  />
                  <Typography variant="caption" color={store.userRating ? "success.main" : "text.secondary"}>
                    {savingId === store.id
                      ? "Saving..."
                      : store.userRating
                      ? "You rated this store. Click to update."
                      : "Click a star to rate."}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <TablePagination
        component="div"
        count={data.pagination.totalItems || 0}
        page={page}
        onPageChange={(_e, newPage) => setPage(newPage)}
        rowsPerPage={limit}
        onRowsPerPageChange={(e) => {
          setLimit(parseInt(e.target.value, 10));
          setPage(0);
        }}
        rowsPerPageOptions={[6, 9, 12, 24]}
        sx={{ mt: 2 }}
      />
    </Box>
  );
};

export default StoreListing;
