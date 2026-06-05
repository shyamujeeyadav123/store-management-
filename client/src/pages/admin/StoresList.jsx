import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TablePagination,
  TextField,
  Grid,
  Button,
  CircularProgress,
} from "@mui/material";
import { adminApi } from "../../api/services.js";
import { useToast } from "../../context/ToastContext.jsx";
import RatingStars from "../../components/RatingStars.jsx";
import useDebounce from "../../hooks/useDebounce.js";

const COLUMNS = [
  { id: "name", label: "Name", sortable: true },
  { id: "email", label: "Email", sortable: true },
  { id: "address", label: "Address", sortable: true },
  { id: "averageRating", label: "Avg. Rating", sortable: false },
];

const StoresList = () => {
  const navigate = useNavigate();
  const { showError } = useToast();

  const [filters, setFilters] = useState({ name: "", email: "", address: "" });
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(10);
  const [data, setData] = useState({ stores: [], pagination: { totalItems: 0 } });
  const [loading, setLoading] = useState(true);

  const debouncedFilters = useDebounce(filters, 400);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: page + 1,
        limit,
        sortBy,
        order,
        ...Object.fromEntries(Object.entries(debouncedFilters).filter(([, v]) => v)),
      };
      const result = await adminApi.listStores(params);
      setData(result);
    } catch (err) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, limit, sortBy, order, debouncedFilters, showError]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleSort = (column) => {
    if (!COLUMNS.find((c) => c.id === column)?.sortable) return;
    if (sortBy === column) {
      setOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setOrder("asc");
    }
  };

  const handleFilterChange = (field) => (e) => {
    setPage(0);
    setFilters((prev) => ({ ...prev, [field]: e.target.value }));
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 2, mb: 2 }}>
        <Typography variant="h4">Stores</Typography>
        <Button variant="contained" onClick={() => navigate("/admin/stores/create")}>
          Create Store
        </Button>
      </Box>

      <Card sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <TextField label="Name" fullWidth size="small" value={filters.name} onChange={handleFilterChange("name")} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField label="Email" fullWidth size="small" value={filters.email} onChange={handleFilterChange("email")} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField label="Address" fullWidth size="small" value={filters.address} onChange={handleFilterChange("address")} />
          </Grid>
        </Grid>
      </Card>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {COLUMNS.map((col) => (
                  <TableCell key={col.id}>
                    {col.sortable ? (
                      <TableSortLabel
                        active={sortBy === col.id}
                        direction={sortBy === col.id ? order : "asc"}
                        onClick={() => handleSort(col.id)}
                      >
                        {col.label}
                      </TableSortLabel>
                    ) : (
                      col.label
                    )}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 5 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : data.stores.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 5 }}>
                    No stores found
                  </TableCell>
                </TableRow>
              ) : (
                data.stores.map((store) => (
                  <TableRow
                    key={store.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => navigate(`/admin/stores/${store.id}`)}
                  >
                    <TableCell>{store.name}</TableCell>
                    <TableCell>{store.email}</TableCell>
                    <TableCell>{store.address || "-"}</TableCell>
                    <TableCell>
                      <RatingStars value={store.averageRating} readOnly size="small" />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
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
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </Card>
    </Box>
  );
};

export default StoresList;
