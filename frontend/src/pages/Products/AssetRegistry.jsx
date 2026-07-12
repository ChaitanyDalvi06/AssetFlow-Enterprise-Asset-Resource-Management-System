import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch,
  InputAdornment,
  Avatar,
  TablePagination,
  Grid,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { assetsAPI, departmentsAPI } from '../../services/api';
import { FiPlus, FiSearch, FiSliders, FiEye, FiTrash2 } from 'react-icons/fi';
import { canRegisterAsset } from '../../utils/permissions';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const AssetRegistry = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [assets, setAssets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [departments, setDepartments] = useState([]);

  // Filter states
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // Register Modal state
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: '',
    serialNumber: '',
    acquisitionCost: 0,
    acquisitionDate: new Date().toISOString().split('T')[0],
    condition: 'Good',
    location: '',
    department: '',
    isBookable: false,
  });

  const fetchAssets = async () => {
    try {
      const res = await assetsAPI.getAll({
        category: categoryFilter,
        department: departmentFilter,
        status: statusFilter,
        search,
        page: page + 1,
        limit: rowsPerPage,
      });
      if (res.data.success) {
        setAssets(res.data.assets || []);
        setTotalCount(res.data.pagination?.total || 0);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMeta = async () => {
    try {
      const [catRes, deptRes] = await Promise.all([
        assetsAPI.getCategories(),
        departmentsAPI.getAll({ status: 'Active' }),
      ]);
      if (catRes.data.success) setCategories(catRes.data.categories || []);
      if (deptRes.data.success) setDepartments(deptRes.data.departments || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [categoryFilter, departmentFilter, statusFilter, page, rowsPerPage]);

  useEffect(() => {
    fetchMeta();
  }, []);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    setPage(0);
    fetchAssets();
  };

  const handleCreateAsset = async () => {
    try {
      if (!form.name || !form.category) {
        toast.error('Please enter name and category');
        return;
      }
      setLoading(true);
      const res = await assetsAPI.create({
        ...form,
        acquisitionCost: Number(form.acquisitionCost),
        department: form.department || undefined
      });
      if (res.data.success) {
        toast.success('Asset registered successfully!');
        setOpen(false);
        fetchAssets();
        setForm({
          name: '',
          category: '',
          serialNumber: '',
          acquisitionCost: 0,
          acquisitionDate: new Date().toISOString().split('T')[0],
          condition: 'Good',
          location: '',
          department: '',
          isBookable: false,
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error registering asset');
    } finally {
      setLoading(false);
    }
  };

  const handleRetireAsset = async (id) => {
    if (window.confirm('Are you sure you want to retire this asset?')) {
      try {
        await assetsAPI.delete(id);
        toast.success('Asset retired');
        fetchAssets();
      } catch (err) {
        toast.error('Failed to retire asset');
      }
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Available: 'success',
      Allocated: 'info',
      Reserved: 'primary',
      'Under Maintenance': 'warning',
      Lost: 'error',
      Retired: 'default',
      Disposed: 'default',
    };
    return colors[status] || 'default';
  };

  const formatRupee = (value) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>Asset Registry</Typography>
          <Typography variant="body2" color="text.secondary">Manage and track all hardware assets across the organization.</Typography>
        </Box>
        {canRegisterAsset(user) && (
          <Button variant="contained" startIcon={<FiPlus />} onClick={() => setOpen(true)}>
            Add Asset
          </Button>
        )}
      </Box>

      {/* Filter Card */}
      <Card sx={{ p: 2, mb: 3 }}>
        <form onSubmit={handleSearchSubmit}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4} md={3}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search Serial, Asset ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: <FiSearch style={{ color: '#64748B', marginRight: 8 }} />,
                }}
              />
            </Grid>
            <Grid item xs={6} sm={2} md={2}>
              <TextField
                select
                fullWidth
                size="small"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                displayEmpty
              >
                <MenuItem value="">Category: All</MenuItem>
                {categories.map((c) => (
                  <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={2} md={2}>
              <TextField
                select
                fullWidth
                size="small"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                displayEmpty
              >
                <MenuItem value="">Department: All</MenuItem>
                {departments.map((d) => (
                  <MenuItem key={d._id} value={d._id}>{d.name}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={2} md={2}>
              <TextField
                select
                fullWidth
                size="small"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                displayEmpty
              >
                <MenuItem value="">Status: All</MenuItem>
                {['Available', 'Allocated', 'Reserved', 'Under Maintenance', 'Lost', 'Retired'].map((st) => (
                  <MenuItem key={st} value={st}>{st}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={2} md={3} display="flex" gap={1}>
              <Button type="submit" variant="outlined" sx={{ flexGrow: 1 }}>Search</Button>
              <Button 
                onClick={() => { setSearch(''); setCategoryFilter(''); setDepartmentFilter(''); setStatusFilter(''); setPage(0); }} 
                variant="text" 
                color="inherit" 
                sx={{ fontSize: '0.75rem' }}
              >
                Clear
              </Button>
            </Grid>
          </Grid>
        </form>
      </Card>

      {/* Main Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Asset Tag</TableCell>
                <TableCell>Asset Name</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Current Holder</TableCell>
                <TableCell>Cost</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Last Audit</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {assets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">No assets found</TableCell>
                </TableRow>
              ) : (
                assets.map((asset) => (
                  <TableRow key={asset._id}>
                    <TableCell sx={{ fontWeight: 700, fontFamily: 'monospace' }}>
                      {asset.assetTag}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{asset.name}</TableCell>
                    <TableCell>{asset.category?.name}</TableCell>
                    <TableCell>
                      {asset.currentHolder ? (
                        <Box display="flex" alignItems="center" gap={1}>
                          <Avatar sx={{ width: 24, height: 24, fontSize: '0.65rem', bgcolor: 'primary.light', fontWeight: 700 }}>
                            {asset.currentHolder.name.charAt(0).toUpperCase()}
                          </Avatar>
                          <Typography variant="body2">{asset.currentHolder.name}</Typography>
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">Unassigned</Typography>
                      )}
                    </TableCell>
                    <TableCell>{formatRupee(asset.acquisitionCost)}</TableCell>
                    <TableCell>
                      <Chip
                        label={asset.status}
                        size="small"
                        color={getStatusColor(asset.status)}
                        sx={{ borderRadius: 1, fontSize: '10px', fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>
                      {asset.lastAuditDate ? new Date(asset.lastAuditDate).toLocaleDateString() : 'Never'}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => navigate(`/assets/${asset._id}`)}>
                        <FiEye style={{ color: '#2563EB' }} />
                      </IconButton>
                      {canRegisterAsset(user) && (
                        <IconButton size="small" onClick={() => handleRetireAsset(asset._id)} disabled={asset.status === 'Retired'}>
                          <FiTrash2 style={{ color: asset.status === 'Retired' ? '#CBD5E1' : '#EF4444' }} />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={totalCount}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
        />
      </Card>

      {/* Add Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800 }}>Register New Asset</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, width: 380 }}>
          <TextField
            label="Asset Name"
            fullWidth
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <TextField
            select
            label="Category"
            fullWidth
            required
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {categories.map((c) => (
              <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
            ))}
          </TextField>
          <TextField
            label="Serial Number"
            fullWidth
            value={form.serialNumber}
            onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
          />
          <TextField
            label="Acquisition Cost"
            fullWidth
            type="number"
            value={form.acquisitionCost}
            onChange={(e) => setForm({ ...form, acquisitionCost: e.target.value })}
            InputProps={{
              startAdornment: <InputAdornment position="start">₹</InputAdornment>,
            }}
          />
          <TextField
            label="Acquisition Date"
            fullWidth
            type="date"
            value={form.acquisitionDate}
            onChange={(e) => setForm({ ...form, acquisitionDate: e.target.value })}
          />
          <TextField
            select
            label="Department Assignment"
            fullWidth
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
          >
            <MenuItem value="">None - Shared Resource</MenuItem>
            {departments.map((d) => (
              <MenuItem key={d._id} value={d._id}>{d.name}</MenuItem>
            ))}
          </TextField>
          <TextField
            label="Location"
            fullWidth
            placeholder="e.g. SFO-FL3-Rack12"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <TextField
            select
            label="Condition"
            fullWidth
            value={form.condition}
            onChange={(e) => setForm({ ...form, condition: e.target.value })}
          >
            {['Excellent', 'Good', 'Fair', 'Poor'].map((cond) => (
              <MenuItem key={cond} value={cond}>{cond}</MenuItem>
            ))}
          </TextField>
          <FormControlLabel
            control={
              <Switch
                checked={form.isBookable}
                onChange={(e) => setForm({ ...form, isBookable: e.target.checked })}
              />
            }
            label="Shared / Bookable Resource (e.g. Projector, Meeting Room)"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button onClick={handleCreateAsset} variant="contained" disabled={loading}>Register</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AssetRegistry;
