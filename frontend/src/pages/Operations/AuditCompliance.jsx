import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  Grid,
  Typography,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
} from '@mui/material';
import { auditsAPI, departmentsAPI, authAPI } from '../../services/api';
import { 
  FiCheckSquare, 
  FiPause, 
  FiPlay, 
  FiPlus, 
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { canCreateAudit, canResolveAudit } from '../../utils/permissions';

const AuditCompliance = () => {
  const { user } = useAuth();
  
  const [activeCycle, setActiveCycle] = useState(null);
  const [discrepancies, setDiscrepancies] = useState([]);

  // Create Cycle Dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [auditors, setAuditors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
    scope: 'organization',
    scopeTarget: '',
    scopeDepartment: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    auditors: []
  });

  // Verify Dialog
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [verifyForm, setVerifyForm] = useState({ status: 'Verified', notes: '' });

  const fetchAudits = async () => {
    try {
      const res = await auditsAPI.getAll();
      if (res.data.success) {
        // Set first active audit as current activeCycle
        const active = res.data.audits?.find(a => ['Active', 'Paused'].includes(a.status));
        if (active) {
          setActiveCycle(active);
          // fetch discrepancy details
          const repRes = await auditsAPI.getReport(active._id);
          if (repRes.data.success) {
            setDiscrepancies(repRes.data.report.discrepancyList || []);
          }
        } else {
          setActiveCycle(null);
          setDiscrepancies([]);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMeta = async () => {
    try {
      const [empRes, deptRes] = await Promise.all([
        authAPI.getEmployees({ role: 'asset_manager' }), // load asset managers as auditors
        departmentsAPI.getAll({ status: 'Active' })
      ]);
      if (empRes.data.success) setAuditors(empRes.data.employees || []);
      if (deptRes.data.success) setDepartments(deptRes.data.departments || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAudits();
    fetchMeta();
  }, []);

  const handleCreateAudit = async () => {
    try {
      if (!createForm.name) {
        toast.error('Audit name is required');
        return;
      }
      const res = await auditsAPI.create(createForm);
      if (res.data.success) {
        toast.success('Audit cycle created and scoped successfully!');
        setCreateOpen(false);
        fetchAudits();
        setCreateForm({
          name: '',
          description: '',
          scope: 'organization',
          scopeTarget: '',
          scopeDepartment: '',
          startDate: new Date().toISOString().split('T')[0],
          endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          auditors: []
        });
      }
    } catch (err) {
      toast.error('Failed to create audit');
    }
  };

  const handleToggleStatus = async () => {
    try {
      const res = await auditsAPI.toggle(activeCycle._id);
      if (res.data.success) {
        toast.success(`Audit cycle status updated to ${res.data.audit.status}`);
        fetchAudits();
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleCloseAudit = async () => {
    if (window.confirm('Are you sure you want to CLOSE this audit cycle? This will lock all details.')) {
      try {
        const res = await auditsAPI.close(activeCycle._id);
        if (res.data.success) {
          toast.success('Audit cycle completed and locked!');
          fetchAudits();
        }
      } catch (err) {
        toast.error('Failed to close audit cycle');
      }
    }
  };

  const handleVerifyAssetClick = (assetEntry) => {
    setSelectedAsset(assetEntry);
    setVerifyForm({ status: 'Verified', notes: '' });
    setVerifyOpen(true);
  };

  const handleVerifySubmit = async () => {
    try {
      const res = await auditsAPI.verify(activeCycle._id, {
        assetId: selectedAsset.asset._id,
        verificationStatus: verifyForm.status,
        notes: verifyForm.notes
      });
      if (res.data.success) {
        toast.success('Verification submitted');
        setVerifyOpen(false);
        fetchAudits();
      }
    } catch (err) {
      toast.error('Failed to verify asset');
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>Audit & Compliance</Typography>
          <Typography variant="body2" color="text.secondary">Run scheduled asset audit cycles with verification progress.</Typography>
        </Box>
        {canCreateAudit(user) && !activeCycle && (
          <Button variant="contained" startIcon={<FiPlus />} onClick={() => setCreateOpen(true)}>
            New Audit Cycle
          </Button>
        )}
      </Box>

      {activeCycle ? (
        <Grid container spacing={3}>
          {/* Main Panel: Current Cycle & Discrepancies */}
          <Grid item xs={12} lg={8}>
            <Card sx={{ p: 3, mb: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>{activeCycle.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{activeCycle.description}</Typography>
                </Box>
                <Chip 
                  label={activeCycle.status} 
                  color={activeCycle.status === 'Active' ? 'success' : 'default'}
                  sx={{ borderRadius: 1, fontWeight: 700 }}
                />
              </Box>

              {/* Progress Bar */}
              <Box mb={2}>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>Overall Audit Progress</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {activeCycle.progress?.percentage || 0}%
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={activeCycle.progress?.percentage || 0} 
                  sx={{ height: 8, borderRadius: 1 }}
                />
                <Box display="flex" justifyContent="space-between" mt={1}>
                  <Typography variant="caption" color="text.secondary">
                    {activeCycle.progress?.verified || 0} of {activeCycle.progress?.total || 0} Verified
                  </Typography>
                  <Typography variant="caption" color="error.main" sx={{ fontWeight: 600 }}>
                    Discrepancy: {activeCycle.progress?.discrepancies || 0} Flagged
                  </Typography>
                </Box>
              </Box>

              {/* Action Actions */}
              {canCreateAudit(user) && (
                <Box display="flex" gap={1.5} sx={{ mt: 3 }}>
                  <Button 
                    variant="outlined" 
                    startIcon={activeCycle.status === 'Active' ? <FiPause /> : <FiPlay />} 
                    onClick={handleToggleStatus}
                  >
                    {activeCycle.status === 'Active' ? 'Pause Audit' : 'Resume'}
                  </Button>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    onClick={handleCloseAudit}
                  >
                    Lock & Complete Audit
                  </Button>
                </Box>
              )}
            </Card>

            {/* Discrepancy List Table */}
            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2 }}>
                Discrepancy List ({discrepancies.length} Issues)
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Asset Tag</TableCell>
                      <TableCell>Name</TableCell>
                      <TableCell>Expected Location</TableCell>
                      <TableCell>Flag Status</TableCell>
                      <TableCell align="right">Verify</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {discrepancies.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center">No active discrepancies flagged in this cycle.</TableCell>
                      </TableRow>
                    ) : (
                      discrepancies.map((d) => (
                        <TableRow key={d.asset._id}>
                          <TableCell sx={{ fontWeight: 700, fontFamily: 'monospace' }}>{d.asset.assetTag}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{d.asset.name}</TableCell>
                          <TableCell>{d.expectedLocation || 'Unassigned'}</TableCell>
                          <TableCell>
                            <Chip 
                              label={d.verificationStatus} 
                              size="small" 
                              color={d.verificationStatus === 'Missing' ? 'error' : 'warning'}
                              sx={{ borderRadius: 0.5, fontSize: '9px', fontWeight: 800 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            {(canResolveAudit(user) || user?.role === 'admin') && (
                              <IconButton size="small" onClick={() => handleVerifyAssetClick(d)}>
                                <FiCheckSquare style={{ color: '#2563EB' }} />
                              </IconButton>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          </Grid>

          {/* Right Sidebar Panel: Manual operations & Auditor assigns */}
          <Grid item xs={12} lg={4}>
            <Card sx={{ p: 3, mb: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2 }}>Manual Verification</Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
                Select an asset from the list to physically check and mark status.
              </Typography>

              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Asset</TableCell>
                      <TableCell align="right">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {activeCycle.assets?.filter(a => a.verificationStatus === 'Pending').slice(0, 5).map((a) => (
                      <TableRow key={a.asset?._id}>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{a.asset?.name}</Typography>
                          <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>{a.asset?.assetTag}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          {(canResolveAudit(user) || user?.role === 'admin') && (
                            <Button size="small" variant="text" onClick={() => handleVerifyAssetClick(a)}>
                              Verify
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>

            <Card sx={{ p: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2 }}>Auditors Assigned</Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                {activeCycle.auditors?.map((aud) => (
                  <Box key={aud._id} display="flex" alignItems="center" gap={1.5}>
                    <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.main', width: 32, height: 32, fontSize: '0.8125rem', fontWeight: 700 }}>
                      {aud.name.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{aud.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{aud.email}</Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Card>
          </Grid>
        </Grid>
      ) : (
        <Card p={4} textAlign="center" sx={{ border: '2px dashed #E2E8F0', p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <FiCheckSquare size={48} style={{ color: '#94A3B8', marginBottom: 16 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>No Active Audit Cycle</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Scheduled compliance checks compile discrepancy reports automatically.
          </Typography>
          {canCreateAudit(user) && (
            <Button variant="contained" onClick={() => setCreateOpen(true)}>Create Audit Cycle</Button>
          )}
        </Card>
      )}

      {/* Create Cycle Dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800 }}>Configure Audit Cycle</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, width: 380 }}>
          <TextField 
            label="Audit Cycle Name" 
            fullWidth 
            value={createForm.name} 
            onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} 
          />
          <TextField 
            label="Description" 
            fullWidth 
            value={createForm.description} 
            onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} 
          />
          <TextField
            select
            label="Audit Scope"
            fullWidth
            value={createForm.scope}
            onChange={(e) => setCreateForm({ ...createForm, scope: e.target.value })}
          >
            <MenuItem value="organization">Organization Wide</MenuItem>
            <MenuItem value="department">Specific Department</MenuItem>
            <MenuItem value="location">Specific Location Filter</MenuItem>
          </TextField>

          {createForm.scope === 'department' && (
            <TextField
              select
              label="Select Department"
              fullWidth
              value={createForm.scopeDepartment}
              onChange={(e) => setCreateForm({ ...createForm, scopeDepartment: e.target.value })}
            >
              {departments.map((d) => (
                <MenuItem key={d._id} value={d._id}>{d.name}</MenuItem>
              ))}
            </TextField>
          )}

          {createForm.scope === 'location' && (
            <TextField
              label="Location Filter Pattern (e.g. SFO)"
              fullWidth
              value={createForm.scopeTarget}
              onChange={(e) => setCreateForm({ ...createForm, scopeTarget: e.target.value })}
            />
          )}

          <TextField 
            label="Start Date" 
            fullWidth 
            type="date" 
            InputLabelProps={{ shrink: true }}
            value={createForm.startDate} 
            onChange={(e) => setCreateForm({ ...createForm, startDate: e.target.value })} 
          />
          <TextField 
            label="End Date" 
            fullWidth 
            type="date" 
            InputLabelProps={{ shrink: true }}
            value={createForm.endDate} 
            onChange={(e) => setCreateForm({ ...createForm, endDate: e.target.value })} 
          />

          <TextField
            select
            label="Assign Auditors"
            fullWidth
            SelectProps={{ multiple: true, value: createForm.auditors }}
            onChange={(e) => setCreateForm({ ...createForm, auditors: e.target.value })}
          >
            {auditors.map((aud) => (
              <MenuItem key={aud._id} value={aud._id}>{aud.name}</MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button onClick={handleCreateAudit} variant="contained">Launch Audit</Button>
        </DialogActions>
      </Dialog>

      {/* Verify Dialog */}
      <Dialog open={verifyOpen} onClose={() => setVerifyOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800 }}>Verify Asset</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, width: 340 }}>
          <Typography variant="body2">Verifying: <strong>{selectedAsset?.asset?.name}</strong></Typography>
          <TextField
            select
            label="Verification Result"
            fullWidth
            value={verifyForm.status}
            onChange={(e) => setVerifyForm({ ...verifyForm, status: e.target.value })}
          >
            <MenuItem value="Verified">Verified (Present & Good)</MenuItem>
            <MenuItem value="Missing">Flag Missing / Lost</MenuItem>
            <MenuItem value="Damaged">Flag Damaged</MenuItem>
          </TextField>
          <TextField
            label="Verification Notes"
            fullWidth
            multiline
            rows={2}
            value={verifyForm.notes}
            onChange={(e) => setVerifyForm({ ...verifyForm, notes: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVerifyOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button onClick={handleVerifySubmit} variant="contained">Submit Verification</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AuditCompliance;
