import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Avatar,
  Grid,
  TextField,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { getRoleInfo, getRolePermissions } from '../../utils/permissions';
import { FiUser, FiMail, FiPhone, FiLock, FiCheck } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { authAPI } from '../../services/api';

const Profile = () => {
  const { user, loadUser } = useAuth();
  
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [loading, setLoading] = useState(false);

  const roleInfo = getRoleInfo(user?.role);
  const permissions = getRolePermissions(user?.role);

  const handleUpdate = async () => {
    try {
      setLoading(true);
      const res = await authAPI.updateProfile({ name, phone, address });
      if (res.data.success) {
        toast.success('Profile updated successfully!');
        loadUser();
      }
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box mb={3}>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>My Profile</Typography>
        <Typography variant="body2" color="text.secondary">Manage your user details and review role-based capabilities.</Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Column: Form details */}
        <Grid item xs={12} md={7}>
          <Card sx={{ p: 4 }}>
            <Box display="flex" alignItems="center" gap={3} mb={4}>
              <Avatar
                sx={{
                  width: 72,
                  height: 72,
                  bgcolor: 'primary.main',
                  fontSize: '1.75rem',
                  fontWeight: 700,
                }}
              >
                {user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'}
              </Avatar>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  {user?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {user?.email}
                </Typography>
                <Box mt={1} sx={{
                  display: 'inline-block',
                  px: 1,
                  py: 0.2,
                  borderRadius: 0.5,
                  fontSize: '10px',
                  fontWeight: 700,
                  color: 'primary.main',
                  bgcolor: 'primary.light',
                  opacity: 0.9,
                }}>
                  ID: {user?.employeeId}
                </Box>
              </Box>
            </Box>

            <Grid container spacing={3} mb={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email Address"
                  value={user?.email}
                  disabled
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Contact Phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Registered Department"
                  value={user?.department?.name || 'Unassigned'}
                  disabled
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Postal Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </Grid>
            </Grid>

            <Button 
              variant="contained" 
              onClick={handleUpdate} 
              disabled={loading}
              sx={{ fontWeight: 700 }}
            >
              Update Settings
            </Button>
          </Card>
        </Grid>

        {/* Right Column: Roles and permissions list */}
        <Grid item xs={12} md={5}>
          <Card sx={{ p: 4, height: '100%' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>
              {roleInfo.label} Permissions
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 3 }}>
              {roleInfo.description}
            </Typography>

            <Divider sx={{ mb: 2 }} />

            <List>
              {permissions.map((perm) => (
                <ListItem key={perm} disableGutters sx={{ py: 1 }}>
                  <ListItemIcon sx={{ minWidth: 32, color: 'success.main' }}>
                    <FiCheck size={18} />
                  </ListItemIcon>
                  <ListItemText 
                    primary={perm} 
                    primaryTypographyProps={{ fontSize: '0.8125rem', fontWeight: 600, color: 'text.secondary' }}
                  />
                </ListItem>
              ))}
            </List>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Profile;
