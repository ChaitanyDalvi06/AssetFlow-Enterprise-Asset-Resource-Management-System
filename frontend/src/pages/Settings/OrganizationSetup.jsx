import React, { useState, useEffect } from 'react';
import {
  Box,
  Tabs,
  Tab,
  Card,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  IconButton,
  Chip,
  Alert,
} from '@mui/material';
import { departmentsAPI, assetsAPI, authAPI } from '../../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiUserCheck, FiCpu } from 'react-icons/fi';
import { toast } from 'react-toastify';

const OrganizationSetup = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [employees, setEmployees] = useState([]);

  // Modal controls
  const [deptOpen, setDeptOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [promoteOpen, setPromoteOpen] = useState(false);

  // Form states
  const [deptForm, setDeptForm] = useState({ name: '', code: '', description: '', parentDepartment: '', head: '' });
  const [catForm, setCatForm] = useState({ name: '', code: '', description: '', customFields: [] });
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [promoteRole, setPromoteRole] = useState('employee');
  const [promoteDept, setPromoteDept] = useState('');

  const [loading, setLoading] = useState(false);

  const fetchDepartments = async () => {
    try {
      const res = await departmentsAPI.getAll();
      if (res.data.success) setDepartments(res.data.departments || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await assetsAPI.getCategories();
      if (res.data.success) setCategories(res.data.categories || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await authAPI.getEmployees();
      if (res.data.success) setEmployees(res.data.employees || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === 0) fetchDepartments();
    if (activeTab === 1) fetchCategories();
    if (activeTab === 2) {
      fetchEmployees();
      fetchDepartments();
    }
  }, [activeTab]);

  const handleCreateDept = async () => {
    try {
      setLoading(true);
      const res = await departmentsAPI.create(deptForm);
      if (res.data.success) {
        toast.success('Department created!');
        setDeptOpen(false);
        fetchDepartments();
        setDeptForm({ name: '', code: '', description: '', parentDepartment: '', head: '' });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating department');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCat = async () => {
    try {
      setLoading(true);
      const res = await assetsAPI.createCategory(catForm);
      if (res.data.success) {
        toast.success('Category created!');
        setCatOpen(false);
        fetchCategories();
        setCatForm({ name: '', code: '', description: '', customFields: [] });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating category');
    } finally {
      setLoading(false);
    }
  };

  const handlePromote = async () => {
    try {
      setLoading(true);
      const res = await authAPI.promoteUser(selectedEmp._id, { role: promoteRole, department: promoteDept || undefined });
      if (res.data.success) {
        toast.success('Employee role updated!');
        setPromoteOpen(false);
        fetchEmployees();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error updating role');
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivateDept = async (id) => {
    if (window.confirm('Are you sure you want to deactivate this department?')) {
      try {
        await departmentsAPI.delete(id);
        toast.success('Department deactivated');
        fetchDepartments();
      } catch (err) {
        toast.error('Failed to deactivate department');
      }
    }
  };

  return (
    <Box>
      <Box mb={3}>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>Organization Setup</Typography>
        <Typography variant="body2" color="text.secondary">Maintain departments, category custom attributes, and employee assignments.</Typography>
      </Box>

      <Tabs 
        value={activeTab} 
        onChange={(e, val) => setActiveTab(val)} 
        sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
      >
        <Tab label="Department Management" sx={{ fontWeight: 700, fontSize: '0.8125rem' }} />
        <Tab label="Asset Category Management" sx={{ fontWeight: 700, fontSize: '0.8125rem' }} />
        <Tab label="Employee Directory" sx={{ fontWeight: 700, fontSize: '0.8125rem' }} />
      </Tabs>

      {/* Tab 0: Departments */}
      {activeTab === 0 && (
        <Card sx={{ p: 3 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Departments</Typography>
            <Button variant="contained" startIcon={<FiPlus />} onClick={() => setDeptOpen(true)}>
              Add Department
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Code</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Manager / Head</TableCell>
                  <TableCell>Parent Department</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {departments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">No departments registered. Create one to begin.</TableCell>
                  </TableRow>
                ) : (
                  departments.map((dept) => (
                    <TableRow key={dept._id}>
                      <TableCell sx={{ fontWeight: 700, fontFamily: 'monospace' }}>{dept.code}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{dept.name}</TableCell>
                      <TableCell>{dept.head?.name || 'None Assigned'}</TableCell>
                      <TableCell>{dept.parentDepartment?.name || '-'}</TableCell>
                      <TableCell>
                        <Chip 
                          label={dept.status} 
                          size="small" 
                          color={dept.status === 'Active' ? 'success' : 'default'}
                          sx={{ borderRadius: 1, fontSize: '10px', fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => handleDeactivateDept(dept._id)} disabled={dept.status === 'Inactive'}>
                          <FiTrash2 style={{ color: dept.status === 'Inactive' ? '#CBD5E1' : '#EF4444' }} />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* Tab 1: Categories */}
      {activeTab === 1 && (
        <Card sx={{ p: 3 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Asset Category Schema</Typography>
            <Button variant="contained" startIcon={<FiPlus />} onClick={() => setCatOpen(true)}>
              Add Category
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Code</TableCell>
                  <TableCell>Category Name</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Custom Attribute Fields</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">No custom categories registered.</TableCell>
                  </TableRow>
                ) : (
                  categories.map((cat) => (
                    <TableRow key={cat._id}>
                      <TableCell sx={{ fontWeight: 700, fontFamily: 'monospace' }}>{cat.code}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{cat.name}</TableCell>
                      <TableCell>{cat.description || '-'}</TableCell>
                      <TableCell>
                        {cat.customFields?.length > 0 ? (
                          cat.customFields.map((f) => (
                            <Chip 
                              key={f.fieldName} 
                              label={`${f.fieldName} (${f.fieldType})`} 
                              size="small" 
                              variant="outlined" 
                              sx={{ mr: 0.5, mb: 0.5, fontSize: '10px', fontWeight: 600 }}
                            />
                          ))
                        ) : (
                          <Typography variant="caption" color="text.secondary">None (Standard fields only)</Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* Tab 2: Employees */}
      {activeTab === 2 && (
        <Card sx={{ p: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 3 }}>Employee Role Assignments</Typography>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>ID</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Department</TableCell>
                  <TableCell>Current Role</TableCell>
                  <TableCell align="right">Promote</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {employees.map((emp) => (
                  <TableRow key={emp._id}>
                    <TableCell sx={{ fontWeight: 700, fontFamily: 'monospace' }}>{emp.employeeId}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{emp.name}</TableCell>
                    <TableCell>{emp.email}</TableCell>
                    <TableCell>{emp.department?.name || 'Unassigned'}</TableCell>
                    <TableCell>
                      <Chip 
                        label={emp.role.replace('_', ' ').toUpperCase()} 
                        size="small" 
                        color={emp.role === 'admin' ? 'error' : emp.role === 'asset_manager' ? 'primary' : emp.role === 'department_head' ? 'warning' : 'default'}
                        sx={{ borderRadius: 1, fontSize: '10px', fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton 
                        size="small" 
                        onClick={() => { setSelectedEmp(emp); setPromoteRole(emp.role); setPromoteDept(emp.department?._id || ''); setPromoteOpen(true); }}
                        disabled={emp.role === 'admin'}
                      >
                        <FiUserCheck style={{ color: emp.role === 'admin' ? '#CBD5E1' : '#2563EB' }} />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* Dept Dialog */}
      <Dialog open={deptOpen} onClose={() => setDeptOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800 }}>Create New Department</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, width: 360 }}>
          <TextField 
            label="Department Code (e.g. IT, ENG)" 
            fullWidth 
            value={deptForm.code} 
            onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} 
          />
          <TextField 
            label="Department Name" 
            fullWidth 
            value={deptForm.name} 
            onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} 
          />
          <TextField 
            label="Description" 
            fullWidth 
            multiline 
            rows={2} 
            value={deptForm.description} 
            onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })} 
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeptOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button onClick={handleCreateDept} variant="contained" disabled={loading}>Create</Button>
        </DialogActions>
      </Dialog>

      {/* Category Dialog */}
      <Dialog open={catOpen} onClose={() => setCatOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800 }}>Create Asset Category</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, width: 380 }}>
          <TextField 
            label="Category Code (e.g. LAP, VEH)" 
            fullWidth 
            value={catForm.code} 
            onChange={(e) => setCatForm({ ...catForm, code: e.target.value })} 
          />
          <TextField 
            label="Category Name" 
            fullWidth 
            value={catForm.name} 
            onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} 
          />
          <TextField 
            label="Description" 
            fullWidth 
            value={catForm.description} 
            onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} 
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCatOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button onClick={handleCreateCat} variant="contained" disabled={loading}>Create</Button>
        </DialogActions>
      </Dialog>

      {/* Promotion Dialog */}
      <Dialog open={promoteOpen} onClose={() => setPromoteOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800 }}>Modify Employee Role</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, width: 360 }}>
          <Typography variant="body2">Updating assignments for: <strong>{selectedEmp?.name}</strong></Typography>
          <TextField
            select
            label="Assign Role"
            fullWidth
            value={promoteRole}
            onChange={(e) => setPromoteRole(e.target.value)}
          >
            <MenuItem value="employee">Employee</MenuItem>
            <MenuItem value="department_head">Department Head</MenuItem>
            <MenuItem value="asset_manager">Asset Manager</MenuItem>
          </TextField>

          <TextField
            select
            label="Assign Department"
            fullWidth
            value={promoteDept}
            onChange={(e) => setPromoteDept(e.target.value)}
          >
            <MenuItem value="">Unassigned</MenuItem>
            {departments.map((dept) => (
              <MenuItem key={dept._id} value={dept._id}>{dept.name}</MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPromoteOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button onClick={handlePromote} variant="contained" color="warning" disabled={loading}>Update Role</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OrganizationSetup;
