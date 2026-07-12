import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  InputAdornment,
  Avatar,
  Tab,
  Tabs,
} from '@mui/material';
import { maintenanceAPI, assetsAPI } from '../../services/api';
import { FiPlus, FiTool, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { canApproveMaintenance } from '../../utils/permissions';
import { toast } from 'react-toastify';

const ServiceDesk = () => {
  const { user } = useAuth();

  const [requests, setRequests] = useState([]);
  const [assets, setAssets] = useState([]);
  const [activeTab, setActiveTab] = useState(0); // 0: Active, 1: History
  const [loading, setLoading] = useState(false);

  // Modals
  const [raiseOpen, setRaiseOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  // Form states
  const [raiseForm, setRaiseForm] = useState({ assetId: '', description: '', priority: 'Medium', estimatedCost: 0 });
  const [statusForm, setStatusForm] = useState({
    status: '',
    assignedTechnician: '',
    resolutionNotes: '',
    rejectionReason: '',
    actualCost: 0
  });
  const [selectedReq, setSelectedReq] = useState(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await maintenanceAPI.getAll();
      if (res.data.success) {
        setRequests(res.data.requests || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssets = async () => {
    try {
      const res = await assetsAPI.getAll({ limit: 100 });
      if (res.data.success) {
        setAssets(res.data.assets || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchAssets();
  }, []);

  const handleRaiseSubmit = async () => {
    try {
      if (!raiseForm.assetId || !raiseForm.description) {
        toast.error('Asset selection and description are required');
        return;
      }
      const res = await maintenanceAPI.create(raiseForm);
      if (res.data.success) {
        toast.success('Maintenance request raised successfully!');
        setRaiseOpen(false);
        setRaiseForm({ assetId: '', description: '', priority: 'Medium', estimatedCost: 0 });
        fetchRequests();
      }
    } catch (err) {
      toast.error('Failed to raise request');
    }
  };

  const handleStatusSubmit = async () => {
    try {
      const res = await maintenanceAPI.updateStatus(selectedReq._id, statusForm);
      if (res.data.success) {
        toast.success(`Request status updated to ${statusForm.status}`);
        setStatusOpen(false);
        fetchRequests();
      }
    } catch (err) {
      toast.error('Error updating maintenance status');
    }
  };

  const handleOpenStatusModal = (req) => {
    setSelectedReq(req);
    setStatusForm({
      status: req.status,
      assignedTechnician: req.assignedTechnician || '',
      resolutionNotes: req.resolutionNotes || '',
      rejectionReason: req.rejectionReason || '',
      actualCost: req.actualCost || 0
    });
    setStatusOpen(true);
  };

  const filteredRequests = requests.filter((r) => {
    if (activeTab === 0) return r.status !== 'Resolved' && r.status !== 'Rejected';
    return r.status === 'Resolved' || r.status === 'Rejected';
  });

  const getPriorityColor = (priority) => {
    const colors = {
      Low: 'default',
      Medium: 'primary',
      High: 'warning',
      Critical: 'error'
    };
    return colors[priority] || 'default';
  };

  const getStatusColor = (status) => {
    const colors = {
      Pending: 'default',
      Approved: 'info',
      'Technician Assigned': 'primary',
      'In Progress': 'warning',
      Resolved: 'success',
      Rejected: 'error'
    };
    return colors[status] || 'default';
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>Service Desk</Typography>
          <Typography variant="body2" color="text.secondary">Asset maintenance, hardware repairs, and diagnostics workflow.</Typography>
        </Box>
        <Button variant="contained" startIcon={<FiPlus />} onClick={() => setRaiseOpen(true)}>
          Raise Repair Request
        </Button>
      </Box>

      <Tabs 
        value={activeTab} 
        onChange={(e, val) => setActiveTab(val)} 
        sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
      >
        <Tab label="Active Repairs" sx={{ fontWeight: 700, fontSize: '0.8125rem' }} />
        <Tab label="Archived / Resolved" sx={{ fontWeight: 700, fontSize: '0.8125rem' }} />
      </Tabs>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Asset Tag</TableCell>
                <TableCell>Asset Name</TableCell>
                <TableCell>Issue Description</TableCell>
                <TableCell>Priority</TableCell>
                <TableCell>Reported By</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Technician</TableCell>
                {canApproveMaintenance(user) && <TableCell align="right">Manage</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">No maintenance logs found</TableCell>
                </TableRow>
              ) : (
                filteredRequests.map((req) => (
                  <TableRow key={req._id}>
                    <TableCell sx={{ fontWeight: 700, fontFamily: 'monospace' }}>
                      {req.asset?.assetTag}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{req.asset?.name}</TableCell>
                    <TableCell>{req.description}</TableCell>
                    <TableCell>
                      <Chip
                        label={req.priority}
                        size="small"
                        color={getPriorityColor(req.priority)}
                        sx={{ borderRadius: 0.5, fontSize: '9px', fontWeight: 800 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{req.raisedBy?.name}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={req.status}
                        size="small"
                        color={getStatusColor(req.status)}
                        sx={{ borderRadius: 1, fontSize: '10px', fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>{req.assignedTechnician || 'Unassigned'}</TableCell>
                    {canApproveMaintenance(user) && (
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => handleOpenStatusModal(req)}>
                          <FiTool style={{ color: '#2563EB' }} />
                        </IconButton>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Raise Dialog */}
      <Dialog open={raiseOpen} onClose={() => setRaiseOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800 }}>Raise Maintenance Request</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, width: 380 }}>
          <TextField
            select
            label="Select Asset"
            fullWidth
            required
            value={raiseForm.assetId}
            onChange={(e) => setRaiseForm({ ...raiseForm, assetId: e.target.value })}
          >
            {assets.map((a) => (
              <MenuItem key={a._id} value={a._id}>{a.name} ({a.assetTag})</MenuItem>
            ))}
          </TextField>
          <TextField
            label="Describe Issue"
            fullWidth
            required
            multiline
            rows={3}
            value={raiseForm.description}
            onChange={(e) => setRaiseForm({ ...raiseForm, description: e.target.value })}
          />
          <TextField
            select
            label="Priority Level"
            fullWidth
            value={raiseForm.priority}
            onChange={(e) => setRaiseForm({ ...raiseForm, priority: e.target.value })}
          >
            {['Low', 'Medium', 'High', 'Critical'].map((pr) => (
              <MenuItem key={pr} value={pr}>{pr}</MenuItem>
            ))}
          </TextField>
          <TextField
            label="Estimated Repair Cost"
            fullWidth
            type="number"
            value={raiseForm.estimatedCost}
            onChange={(e) => setRaiseForm({ ...raiseForm, estimatedCost: e.target.value })}
            InputProps={{
              startAdornment: <InputAdornment position="start">₹</InputAdornment>,
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRaiseOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button onClick={handleRaiseSubmit} variant="contained">Submit Request</Button>
        </DialogActions>
      </Dialog>

      {/* Manage Status Dialog */}
      <Dialog open={statusOpen} onClose={() => setStatusOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800 }}>Manage Repair Order</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, width: 360 }}>
          <TextField
            select
            label="Update Workflow Status"
            fullWidth
            value={statusForm.status}
            onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
          >
            <MenuItem value="Pending">Pending</MenuItem>
            <MenuItem value="Approved">Approved (In Maintenance)</MenuItem>
            <MenuItem value="Rejected">Rejected</MenuItem>
            <MenuItem value="Technician Assigned">Technician Assigned</MenuItem>
            <MenuItem value="In Progress">In Progress</MenuItem>
            <MenuItem value="Resolved">Resolved (Complete)</MenuItem>
          </TextField>

          {statusForm.status === 'Rejected' && (
            <TextField
              label="Rejection Reason"
              fullWidth
              required
              value={statusForm.rejectionReason}
              onChange={(e) => setStatusForm({ ...statusForm, rejectionReason: e.target.value })}
            />
          )}

          {statusForm.status === 'Technician Assigned' && (
            <TextField
              label="Assign Technician Name"
              fullWidth
              required
              value={statusForm.assignedTechnician}
              onChange={(e) => setStatusForm({ ...statusForm, assignedTechnician: e.target.value })}
            />
          )}

          {statusForm.status === 'Resolved' && (
            <>
              <TextField
                label="Resolution Notes"
                fullWidth
                required
                multiline
                rows={2}
                value={statusForm.resolutionNotes}
                onChange={(e) => setStatusForm({ ...statusForm, resolutionNotes: e.target.value })}
              />
              <TextField
                label="Actual Cost"
                fullWidth
                type="number"
                value={statusForm.actualCost}
                onChange={(e) => setStatusForm({ ...statusForm, actualCost: e.target.value })}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button onClick={handleStatusSubmit} variant="contained" color="primary">Update Status</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ServiceDesk;
