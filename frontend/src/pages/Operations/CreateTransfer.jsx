import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  Grid,
  Typography,
  TextField,
  Button,
  Stepper,
  Step,
  StepLabel,
  MenuItem,
  Alert,
  Avatar,
  CircularProgress,
  Divider,
  Chip,
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { assetsAPI, allocationsAPI, departmentsAPI, authAPI } from '../../services/api';
import { FiArrowLeft, FiSend, FiAlertCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';

const CreateTransfer = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeStep] = useState(0);
  const [assetId, setAssetId] = useState(location.state?.assetId || '');
  const [asset, setAsset] = useState(null);
  const [loadingAsset, setLoadingAsset] = useState(false);

  // Form states
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    requestedFor: '',
    toDepartment: '',
    justification: '',
    expectedReturnDate: '',
  });

  const steps = ['Requested', 'Manager Approval', 'Asset Handoff', 'Completed'];

  useEffect(() => {
    const fetchAssetAndMeta = async () => {
      try {
        if (assetId) {
          setLoadingAsset(true);
          const res = await assetsAPI.getById(assetId);
          if (res.data.success) setAsset(res.data.asset);
          setLoadingAsset(false);
        }

        const [empRes, deptRes] = await Promise.all([
          authAPI.getEmployees(),
          departmentsAPI.getAll({ status: 'Active' }),
        ]);

        if (empRes.data.success) setEmployees(empRes.data.employees || []);
        if (deptRes.data.success) setDepartments(deptRes.data.departments || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchAssetAndMeta();
  }, [assetId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!assetId || !form.requestedFor || !form.toDepartment || !form.justification) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const res = await allocationsAPI.createTransfer({
        assetId,
        requestedFor: form.requestedFor,
        toDepartment: form.toDepartment,
        justification: form.justification,
        expectedReturnDate: form.expectedReturnDate || undefined,
      });

      if (res.data.success) {
        toast.success('Transfer request submitted successfully!');
        navigate('/transfers');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting transfer request');
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box mb={4} display="flex" alignItems="center" gap={2}>
        <Button onClick={() => navigate('/transfers')} startIcon={<FiArrowLeft />} variant="text" color="inherit">
          Back to Hub
        </Button>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>Transfer Hub</Typography>
          <Typography variant="body2" color="text.secondary">Asset Reallocation Process</Typography>
        </Box>
      </Box>

      {/* Stepper */}
      <Box sx={{ width: '100%', mb: 5 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      <Grid container spacing={4}>
        {/* Left Column: Selected Asset */}
        <Grid item xs={12} md={5}>
          <Card sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Selected Asset</Typography>
            
            {loadingAsset ? (
              <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>
            ) : asset ? (
              <Box>
                <Box
                  component="img"
                  src={asset.photos?.[0] || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&auto=format&fit=crop&q=60'}
                  alt={asset.name}
                  sx={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 1, mb: 2 }}
                />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>{asset.name}</Typography>
                <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'primary.main', fontWeight: 700, display: 'block', mb: 2 }}>
                  ID: {asset.assetTag}
                </Typography>

                <Divider sx={{ my: 2 }} />

                <Grid container spacing={1.5}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary" display="block">Category</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{asset.category?.name}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary" display="block">Location</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{asset.location || 'Not set'}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary" display="block">Condition</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{asset.condition}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary" display="block">Current Status</Typography>
                    <Chip label={asset.status} size="small" color={asset.status === 'Allocated' ? 'info' : 'success'} sx={{ height: 18, borderRadius: 0.5, fontSize: '9px', fontWeight: 700 }} />
                  </Grid>
                </Grid>

                {asset.status === 'Allocated' && (
                  <Alert 
                    severity="warning" 
                    icon={<FiAlertCircle />}
                    sx={{ mt: 3, borderRadius: 1, border: '1px solid rgba(245,158,11,0.2)' }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.8125rem' }}>Asset Already Held</Typography>
                    <Typography variant="caption">
                      Currently allocated to <strong>{asset.currentHolder?.name || 'an employee'}</strong>. 
                      Initiating a transfer will notify the current holder and require their manager's approval.
                    </Typography>
                  </Alert>
                )}
              </Box>
            ) : (
              <Box p={3} textAlign="center" sx={{ border: '2px dashed #E2E8F0', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">No asset pre-selected. Go to Asset Registry to request a transfer.</Typography>
              </Box>
            )}
          </Card>
        </Grid>

        {/* Right Column: Form */}
        <Grid item xs={12} md={7}>
          <Card sx={{ p: 4 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 3 }}>Create Transfer Request</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Submit a formal request to reallocate this asset to another employee or department.
            </Typography>

            <form onSubmit={handleSubmit}>
              <Box display="flex" flexDirection="column" gap={3}>
                <TextField
                  select
                  label="Requesting Employee"
                  fullWidth
                  required
                  value={form.requestedFor}
                  onChange={(e) => setForm({ ...form, requestedFor: e.target.value })}
                >
                  {employees.map((emp) => (
                    <MenuItem key={emp._id} value={emp._id}>
                      {emp.name} ({emp.employeeId})
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  label="Target Department"
                  fullWidth
                  required
                  value={form.toDepartment}
                  onChange={(e) => setForm({ ...form, toDepartment: e.target.value })}
                >
                  {departments.map((d) => (
                    <MenuItem key={d._id} value={d._id}>{d.name}</MenuItem>
                  ))}
                </TextField>

                <TextField
                  label="Business Justification"
                  fullWidth
                  required
                  multiline
                  rows={4}
                  placeholder="Provide reason for transfer request..."
                  value={form.justification}
                  onChange={(e) => setForm({ ...form, justification: e.target.value })}
                />

                <TextField
                  label="Expected Return Date (Optional)"
                  fullWidth
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={form.expectedReturnDate}
                  onChange={(e) => setForm({ ...form, expectedReturnDate: e.target.value })}
                />

                <Box display="flex" justifyContent="flex-end" gap={2} sx={{ mt: 2 }}>
                  <Button onClick={() => navigate('/transfers')} color="inherit" sx={{ fontWeight: 600 }}>
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    variant="contained" 
                    endIcon={<FiSend />}
                    disabled={!assetId}
                    sx={{
                      bgcolor: 'primary.main',
                      color: 'white',
                      fontWeight: 700,
                      boxShadow: 'none',
                      '&:hover': { bgcolor: 'primary.dark' }
                    }}
                  >
                    Submit Request
                  </Button>
                </Box>
              </Box>
            </form>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CreateTransfer;
