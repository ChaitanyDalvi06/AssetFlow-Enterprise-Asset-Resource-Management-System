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
  Avatar,
  Tab,
  Tabs,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { allocationsAPI } from '../../services/api';
import { FiPlus, FiCheck, FiX, FiInfo } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { canApproveTransfer } from '../../utils/permissions';
import { toast } from 'react-toastify';

const TransferHub = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [transfers, setTransfers] = useState([]);
  const [activeTab, setActiveTab] = useState(0); // 0: Pending, 1: Processed
  const [loading, setLoading] = useState(false);

  // Reject Dialog
  const [rejectOpen, setRejectOpen] = useState(false);
  const [selectedReqId, setSelectedReqId] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  const fetchTransfers = async () => {
    try {
      setLoading(true);
      const res = await allocationsAPI.getTransfers();
      if (res.data.success) {
        setTransfers(res.data.transfers || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransfers();
  }, []);

  const handleAction = async (id, action) => {
    if (action === 'reject') {
      setSelectedReqId(id);
      setRejectOpen(true);
      return;
    }
    
    if (window.confirm('Are you sure you want to approve this transfer request?')) {
      try {
        const res = await allocationsAPI.approveTransfer(id, { action: 'approve' });
        if (res.data.success) {
          toast.success('Transfer approved successfully!');
          fetchTransfers();
        }
      } catch (err) {
        toast.error('Failed to approve transfer');
      }
    }
  };

  const handleRejectSubmit = async () => {
    try {
      const res = await allocationsAPI.approveTransfer(selectedReqId, {
        action: 'reject',
        rejectionReason: rejectReason
      });
      if (res.data.success) {
        toast.success('Transfer request rejected');
        setRejectOpen(false);
        setRejectReason('');
        fetchTransfers();
      }
    } catch (err) {
      toast.error('Error rejecting transfer');
    }
  };

  const filteredTransfers = transfers.filter((t) => {
    if (activeTab === 0) return t.status === 'Requested';
    return t.status !== 'Requested';
  });

  const getStatusColor = (status) => {
    const colors = {
      Requested: 'warning',
      Approved: 'info',
      Completed: 'success',
      Rejected: 'error'
    };
    return colors[status] || 'default';
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>Transfer Hub</Typography>
          <Typography variant="body2" color="text.secondary">Review and approve asset reallocations across departments.</Typography>
        </Box>
        <Button variant="contained" startIcon={<FiPlus />} onClick={() => navigate('/assets')}>
          New Transfer Request
        </Button>
      </Box>

      <Tabs 
        value={activeTab} 
        onChange={(e, val) => setActiveTab(val)} 
        sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
      >
        <Tab label="Pending Actions" sx={{ fontWeight: 700, fontSize: '0.8125rem' }} />
        <Tab label="Processed Requests" sx={{ fontWeight: 700, fontSize: '0.8125rem' }} />
      </Tabs>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Asset Tag</TableCell>
                <TableCell>Asset Name</TableCell>
                <TableCell>Requested For</TableCell>
                <TableCell>From / To Department</TableCell>
                <TableCell>Justification</TableCell>
                <TableCell>Status</TableCell>
                {canApproveTransfer(user) && activeTab === 0 && <TableCell align="right">Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredTransfers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">No transfer requests in this view</TableCell>
                </TableRow>
              ) : (
                filteredTransfers.map((req) => (
                  <TableRow key={req._id}>
                    <TableCell sx={{ fontWeight: 700, fontFamily: 'monospace' }}>
                      {req.asset?.assetTag}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{req.asset?.name}</TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Avatar sx={{ width: 24, height: 24, fontSize: '0.65rem', bgcolor: 'primary.light', fontWeight: 700 }}>
                          {req.requestedFor?.name.charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{req.requestedFor?.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{req.requestedFor?.employeeId}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {req.fromDepartment?.name || 'Shared'} &rarr; {req.toDepartment?.name}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {req.justification}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={req.status}
                        size="small"
                        color={getStatusColor(req.status)}
                        sx={{ borderRadius: 1, fontSize: '10px', fontWeight: 700 }}
                      />
                    </TableCell>
                    {canApproveTransfer(user) && activeTab === 0 && (
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => handleAction(req._id, 'approve')} sx={{ color: 'success.main', mr: 0.5 }}>
                          <FiCheck size={18} />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleAction(req._id, 'reject')} sx={{ color: 'error.main' }}>
                          <FiX size={18} />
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

      {/* Reject Dialog */}
      <Dialog open={rejectOpen} onClose={() => setRejectOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800 }}>Reject Transfer Request</DialogTitle>
        <DialogContent sx={{ width: 340, pt: 1 }}>
          <TextField
            label="Reason for Rejection"
            fullWidth
            required
            multiline
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button onClick={handleRejectSubmit} variant="contained" color="error">Reject Request</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TransferHub;
