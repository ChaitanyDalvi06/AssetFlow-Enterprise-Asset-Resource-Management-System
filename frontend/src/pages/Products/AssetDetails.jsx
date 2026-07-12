import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  Grid,
  Typography,
  Chip,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  CircularProgress,
  Divider,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { assetsAPI, allocationsAPI, authAPI } from '../../services/api';
import { FiArrowLeft, FiRepeat, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { canAllocateAsset } from '../../utils/permissions';

const AssetDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [asset, setAsset] = useState(null);
  const [allocHistory, setAllocHistory] = useState([]);
  const [maintHistory, setMaintHistory] = useState([]);
  const [activeTab, setActiveTab] = useState(0);

  // Allocate Dialog State
  const [allocOpen, setAllocOpen] = useState(false);
  const [allocForm, setAllocForm] = useState({ allocatedTo: '', expectedReturnDate: '', notes: '' });
  const [employees, setEmployees] = useState([]);

  // Return Dialog State
  const [returnOpen, setReturnOpen] = useState(false);
  const [returnForm, setReturnForm] = useState({ conditionAtReturn: 'Good', returnNotes: '' });
  const [selectedAllocId, setSelectedAllocId] = useState('');

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const res = await assetsAPI.getById(id);
      if (res.data.success) {
        setAsset(res.data.asset);
        setAllocHistory(res.data.allocationHistory || []);
        setMaintHistory(res.data.maintenanceHistory || []);
      }
    } catch (err) {
      toast.error('Error fetching asset details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleOpenAllocate = async () => {
    try {
      const res = await authAPI.getEmployees();
      if (res.data.success) {
        setEmployees(res.data.employees || []);
        setAllocOpen(true);
      }
    } catch (err) {
      toast.error('Failed to load employees list');
    }
  };

  const handleAllocate = async () => {
    try {
      if (!allocForm.allocatedTo) {
        toast.error('Please select an employee');
        return;
      }
      const res = await allocationsAPI.allocate({
        assetId: asset._id,
        allocatedTo: allocForm.allocatedTo,
        expectedReturnDate: allocForm.expectedReturnDate || undefined,
        notes: allocForm.notes
      });
      if (res.data.success) {
        toast.success('Asset allocated successfully!');
        setAllocOpen(false);
        fetchDetails();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to allocate asset');
    }
  };

  const handleOpenReturn = (allocId) => {
    setSelectedAllocId(allocId);
    setReturnOpen(true);
  };

  const handleReturn = async () => {
    try {
      const res = await allocationsAPI.returnAsset(selectedAllocId, returnForm);
      if (res.data.success) {
        toast.success('Asset returned successfully!');
        setReturnOpen(false);
        fetchDetails();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to return asset');
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!asset) {
    return (
      <Box p={3} textAlign="center">
        <Typography variant="h6">Asset not found</Typography>
        <Button onClick={() => navigate('/assets')} startIcon={<FiArrowLeft />}>Back to registry</Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box mb={3} display="flex" alignItems="center" gap={2}>
        <Button onClick={() => navigate('/assets')} startIcon={<FiArrowLeft />} variant="text" color="inherit">
          Back
        </Button>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>Asset Details</Typography>
      </Box>

      <Grid container spacing={3} mb={4}>
        {/* Left Column - Core Data */}
        <Grid item xs={12} md={5}>
          <Card sx={{ p: 3, height: '100%' }}>
            <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>{asset.name}</Typography>
                <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700, color: 'primary.main', display: 'block', mt: 0.5 }}>
                  {asset.assetTag}
                </Typography>
              </Box>
              <Chip 
                label={asset.status} 
                color={asset.status === 'Available' ? 'success' : asset.status === 'Allocated' ? 'info' : 'warning'} 
                sx={{ borderRadius: 1, fontWeight: 700, fontSize: '11px' }}
              />
            </Box>

            <Divider sx={{ my: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary" display="block">Category</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{asset.category?.name}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary" display="block">Serial Number</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{asset.serialNumber || 'N/A'}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary" display="block">Acquisition Cost</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(asset.acquisitionCost)}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary" display="block">Acquisition Date</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{new Date(asset.acquisitionDate).toLocaleDateString()}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary" display="block">Condition</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{asset.condition}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary" display="block">Location</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{asset.location || 'Not Specified'}</Typography>
              </Grid>
            </Grid>

            {asset.currentHolder && (
              <Box sx={{ mt: 3, p: 2, bgcolor: '#F8FAFC', borderRadius: 1, border: '1px solid #E2E8F0' }}>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1, fontWeight: 700 }}>
                  CURRENT HOLDER
                </Typography>
                <Box display="flex" alignItems="center" gap={1.5}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32, fontSize: '0.8125rem', fontWeight: 700 }}>
                    {asset.currentHolder.name.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{asset.currentHolder.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{asset.currentHolder.employeeId}</Typography>
                  </Box>
                </Box>
              </Box>
            )}

            <Box sx={{ mt: 4 }} display="flex" gap={1.5} flexDirection="column">
              {asset.status === 'Available' && canAllocateAsset(user) && (
                <Button variant="contained" fullWidth startIcon={<FiCheckCircle />} onClick={handleOpenAllocate}>
                  Allocate Asset
                </Button>
              )}
              {asset.status === 'Allocated' && (
                <>
                  <Button 
                    variant="outlined" 
                    fullWidth 
                    startIcon={<FiRepeat />} 
                    onClick={() => navigate('/transfers', { state: { assetId: asset._id } })}
                  >
                    Transfer Request
                  </Button>
                  {canAllocateAsset(user) && (
                    <Button 
                      variant="contained" 
                      color="warning" 
                      fullWidth 
                      onClick={() => {
                        const activeAlloc = allocHistory.find(h => h.status === 'Active');
                        if (activeAlloc) handleOpenReturn(activeAlloc._id);
                      }}
                    >
                      Mark Returned
                    </Button>
                  )}
                </>
              )}
            </Box>
          </Card>
        </Grid>

        {/* Right Column - Tabs & Logs */}
        <Grid item xs={12} md={7}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Tabs value={activeTab} onChange={(e, val) => setActiveTab(val)} sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
              <Tab label="Allocation History" sx={{ fontWeight: 700, fontSize: '0.8125rem' }} />
              <Tab label="Maintenance Log" sx={{ fontWeight: 700, fontSize: '0.8125rem' }} />
            </Tabs>

            <Box p={3} sx={{ flexGrow: 1, overflowY: 'auto' }}>
              {activeTab === 0 && (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>User</TableCell>
                        <TableCell>Checkout Date</TableCell>
                        <TableCell>Return Date</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {allocHistory.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} align="center">No assignment history found</TableCell>
                        </TableRow>
                      ) : (
                        allocHistory.map((h) => (
                          <TableRow key={h._id}>
                            <TableCell sx={{ fontWeight: 600 }}>{h.allocatedTo?.name}</TableCell>
                            <TableCell>{new Date(h.createdAt).toLocaleDateString()}</TableCell>
                            <TableCell>
                              {h.actualReturnDate ? new Date(h.actualReturnDate).toLocaleDateString() : h.expectedReturnDate ? `Due: ${new Date(h.expectedReturnDate).toLocaleDateString()}` : 'No limit'}
                            </TableCell>
                            <TableCell>
                              <Chip 
                                label={h.status} 
                                size="small" 
                                color={h.status === 'Returned' ? 'success' : h.status === 'Active' ? 'info' : 'warning'}
                                sx={{ borderRadius: 0.5, fontSize: '9px', fontWeight: 700 }}
                              />
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {activeTab === 1 && (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Issue Description</TableCell>
                        <TableCell>Priority</TableCell>
                        <TableCell>Date Raised</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {maintHistory.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} align="center">No maintenance logs found</TableCell>
                        </TableRow>
                      ) : (
                        maintHistory.map((m) => (
                          <TableRow key={m._id}>
                            <TableCell sx={{ fontWeight: 600 }}>{m.description}</TableCell>
                            <TableCell>
                              <Chip 
                                label={m.priority} 
                                size="small" 
                                color={m.priority === 'Critical' ? 'error' : m.priority === 'High' ? 'warning' : 'default'}
                                sx={{ borderRadius: 0.5, fontSize: '9px', fontWeight: 700 }}
                              />
                            </TableCell>
                            <TableCell>{new Date(m.createdAt).toLocaleDateString()}</TableCell>
                            <TableCell>
                              <Chip 
                                label={m.status} 
                                size="small" 
                                color={m.status === 'Resolved' ? 'success' : 'warning'} 
                                sx={{ borderRadius: 0.5, fontSize: '9px', fontWeight: 700 }}
                              />
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Allocate Dialog */}
      <Dialog open={allocOpen} onClose={() => setAllocOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800 }}>Allocate Asset</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, width: 360 }}>
          <TextField
            select
            label="Allocate To Employee"
            fullWidth
            required
            value={allocForm.allocatedTo}
            onChange={(e) => setAllocForm({ ...allocForm, allocatedTo: e.target.value })}
          >
            {employees.map((emp) => (
              <MenuItem key={emp._id} value={emp._id}>
                {emp.name} ({emp.employeeId})
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Expected Return Date"
            fullWidth
            type="date"
            InputLabelProps={{ shrink: true }}
            value={allocForm.expectedReturnDate}
            onChange={(e) => setAllocForm({ ...allocForm, expectedReturnDate: e.target.value })}
          />
          <TextField
            label="Internal Notes"
            fullWidth
            multiline
            rows={2}
            value={allocForm.notes}
            onChange={(e) => setAllocForm({ ...allocForm, notes: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAllocOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button onClick={handleAllocate} variant="contained">Confirm Allocation</Button>
        </DialogActions>
      </Dialog>

      {/* Return Dialog */}
      <Dialog open={returnOpen} onClose={() => setReturnOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800 }}>Verify Condition & Return</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, width: 360 }}>
          <TextField
            select
            label="Check-In Condition"
            fullWidth
            value={returnForm.conditionAtReturn}
            onChange={(e) => setReturnForm({ ...returnForm, conditionAtReturn: e.target.value })}
          >
            {['Excellent', 'Good', 'Fair', 'Poor'].map((c) => (
              <MenuItem key={c} value={c}>{c}</MenuItem>
            ))}
          </TextField>
          <TextField
            label="Check-In Notes"
            fullWidth
            multiline
            rows={2}
            value={returnForm.returnNotes}
            onChange={(e) => setReturnForm({ ...returnForm, returnNotes: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReturnOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button onClick={handleReturn} variant="contained" color="warning">Verify & Check In</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AssetDetails;
