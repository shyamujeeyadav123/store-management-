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
  MenuItem,
  Grid,
  Chip,
  Button,
  CircularProgress,
} from "@mui/material";
import { adminApi } from "../../api/services.js";
import { useToast } from "../../context/ToastContext.jsx";
import { ROLES, ROLE_LABELS } from "../../utils/constants.js";
import useDebounce from "../../hooks/useDebounce.js";

const COLUMNS = [
  { id: "name", label: "Name", sortable: true },
  { id: "email", label: "Email", sortable: true },
  { id: "address", label: "Address", sortable: true },
  { id: "role", label: "Role", sortable: true },
];

const UsersList = () => {
  const navigate = useNavigate();
  const { showError } = useToast();

  const [filters, setFilters] = useState({ name: "", email: "", address: "", role: "" });
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(10);
  const [data, setData] = useState({ users: [], pagination: { totalItems: 0 } });
  const [loading, setLoading] = useState(true);

  const debouncedFilters = useDebounce(filters, 400);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: page + 1,
        limit,
        sortBy,
        order,
        ...Object.fromEntries(Object.entries(debouncedFilters).filter(([, v]) => v)),
      };
      const result = await adminApi.listUsers(params);
      setData(result);
    } catch (err) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, limit, sortBy, order, debouncedFilters, showError]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSort = (column) => {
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
        <Typography variant="h4">Users</Typography>
        <Button variant="contained" onClick={() => navigate("/admin/users/create")}>
          Create User
        </Button>
      </Box>

      <Card sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <TextField label="Name" fullWidth size="small" value={filters.name} onChange={handleFilterChange("name")} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField label="Email" fullWidth size="small" value={filters.email} onChange={handleFilterChange("email")} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField label="Address" fullWidth size="small" value={filters.address} onChange={handleFilterChange("address")} />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField select label="Role" fullWidth size="small" value={filters.role} onChange={handleFilterChange("role")}>
              <MenuItem value="">All Roles</MenuItem>
              {Object.values(ROLES).map((role) => (
                <MenuItem key={role} value={role}>
                  {ROLE_LABELS[role]}
                </MenuItem>
              ))}
            </TextField>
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
                    <TableSortLabel
                      active={sortBy === col.id}
                      direction={sortBy === col.id ? order : "asc"}
                      onClick={() => handleSort(col.id)}
                    >
                      {col.label}
                    </TableSortLabel>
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
              ) : data.users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 5 }}>
                    No users found
                  </TableCell>
                </TableRow>
              ) : (
                data.users.map((user) => (
                  <TableRow
                    key={user.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    onClick={() => navigate(`/admin/users/${user.id}`)}
                  >
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.address || "-"}</TableCell>
                    <TableCell>
                      <Chip size="small" label={ROLE_LABELS[user.role] || user.role} />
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

export default UsersList;
