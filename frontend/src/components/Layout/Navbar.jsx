import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Menu,
  MenuItem,
  Avatar,
  Box,
  Badge,
  Popover,
  List,
  ListItem,
  ListItemText,
  Button,
  InputBase,
  Divider,
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getRoleInfo } from '../../utils/permissions';
import { 
  FiBell, 
  FiSettings, 
  FiHelpCircle, 
  FiSearch, 
  FiMenu, 
  FiUser, 
  FiLogOut,
  FiCircle 
} from 'react-icons/fi';
import { notificationsAPI } from '../../services/api';

const Navbar = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const roleInfo = getRoleInfo(user?.role);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      if (!user) return;
      const res = await notificationsAPI.getAll();
      if (res.data.success) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, [user]);

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleNotificationOpen = (event) => {
    setNotificationAnchor(event.currentTarget);
    fetchNotifications();
  };
  const handleNotificationClose = () => setNotificationAnchor(null);

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      fetchNotifications();
      handleNotificationClose();
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotificationClick = async (notif) => {
    try {
      await notificationsAPI.markRead(notif._id);
      fetchNotifications();
      handleNotificationClose();
      // Redirect based on entity
      if (notif.relatedEntityType === 'Asset') navigate(`/assets/${notif.relatedEntityId}`);
      if (notif.relatedEntityType === 'TransferRequest') navigate('/transfers');
      if (notif.relatedEntityType === 'MaintenanceRequest') navigate('/maintenance');
      if (notif.relatedEntityType === 'Booking') navigate('/bookings');
      if (notif.relatedEntityType === 'AuditCycle') navigate('/audits');
    } catch (err) {
      console.error(err);
    }
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Executive Overview';
    if (path.startsWith('/assets')) return 'Asset Registry';
    if (path.startsWith('/transfers')) return 'Transfer Hub';
    if (path.startsWith('/maintenance')) return 'Service Desk';
    if (path.startsWith('/audits')) return 'Audit & Compliance';
    if (path.startsWith('/bookings')) return 'Resource Booking';
    if (path.startsWith('/reports')) return 'Reports & Analytics';
    if (path.startsWith('/org-setup')) return 'Organization Setup';
    if (path.startsWith('/profile')) return 'User Profile';
    if (path.startsWith('/settings')) return 'Settings';
    return 'AssetFlow';
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        zIndex: (theme) => theme.zIndex.drawer - 1,
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
        {/* Left Side: Menu toggle & Page Title */}
        <Box display="flex" alignItems="center" gap={1.5}>
          <IconButton
            onClick={onMenuClick}
            edge="start"
            sx={{ display: { xs: 'flex', md: 'none' }, color: 'text.primary' }}
          >
            <FiMenu size={20} />
          </IconButton>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: 'text.primary',
              fontSize: { xs: '1.15rem', sm: '1.5rem' },
            }}
          >
            {getPageTitle()}
          </Typography>
        </Box>

        {/* Right Side: Search bar, Help, Notifications, User Menu */}
        <Box display="flex" alignItems="center" gap={{ xs: 1, sm: 2 }}>
          {/* Search bar */}
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              bgcolor: 'background.default',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              px: 1.5,
              py: 0.5,
              width: 260,
            }}
          >
            <FiSearch size={16} style={{ color: '#64748B', marginRight: 8 }} />
            <InputBase
              placeholder="Search assets, locations, audits..."
              sx={{ fontSize: '0.8125rem', width: '100%' }}
            />
          </Box>

          {/* Notifications */}
          <IconButton 
            onClick={handleNotificationOpen}
            sx={{ color: 'text.secondary' }}
          >
            <Badge badgeContent={unreadCount} color="error" max={9}>
              <FiBell size={18} />
            </Badge>
          </IconButton>

          <Popover
            anchorEl={notificationAnchor}
            open={Boolean(notificationAnchor)}
            onClose={handleNotificationClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            PaperProps={{ sx: { width: 320, maxHeight: 400, mt: 1, borderRadius: 1 } }}
          >
            <Box p={1.5} display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" sx={{ fontWeight: 700 }}>Notifications</Typography>
              {unreadCount > 0 && (
                <Button size="small" onClick={handleMarkAllRead} sx={{ fontSize: '0.75rem', fontWeight: 600 }}>
                  Mark all as read
                </Button>
              )}
            </Box>
            <Divider />
            {notifications.length === 0 ? (
              <Box p={3} textAlign="center">
                <Typography variant="body2" color="text.secondary">No new notifications</Typography>
              </Box>
            ) : (
              <List sx={{ py: 0, maxHeight: 320, overflowY: 'auto' }}>
                {notifications.map((notif) => (
                  <ListItem 
                    key={notif._id}
                    button
                    onClick={() => handleNotificationClick(notif)}
                    sx={{ 
                      borderBottom: '1px solid #F1F5F9',
                      bgcolor: notif.isRead ? 'transparent' : '#EFF6FF',
                      py: 1,
                      px: 2,
                    }}
                  >
                    {!notif.isRead && <FiCircle size={6} fill="#2563EB" style={{ color: '#2563EB', marginRight: 8 }} />}
                    <ListItemText
                      primary={notif.title}
                      secondary={notif.message}
                      primaryTypographyProps={{ fontSize: '0.785rem', fontWeight: notif.isRead ? 600 : 700 }}
                      secondaryTypographyProps={{ fontSize: '0.7rem' }}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Popover>

          {/* Help Icon */}
          <IconButton sx={{ display: { xs: 'none', sm: 'inline-flex' }, color: 'text.secondary' }}>
            <FiHelpCircle size={18} />
          </IconButton>

          {/* Settings Icon */}
          <IconButton onClick={() => navigate('/settings')} sx={{ display: { xs: 'none', sm: 'inline-flex' }, color: 'text.secondary' }}>
            <FiSettings size={18} />
          </IconButton>

          {/* User profile avatar dropdown */}
          <Box display="flex" alignItems="center" gap={1} onClick={handleMenuOpen} sx={{ cursor: 'pointer' }}>
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: 'primary.main',
                fontSize: '0.8125rem',
                fontWeight: 700,
                border: '2px solid white',
              }}
            >
              {user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'}
            </Avatar>
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            PaperProps={{ sx: { width: 220, mt: 1, borderRadius: 1 } }}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <Box px={2} py={1.5} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {user?.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {user?.email}
              </Typography>
              <Box mt={0.5} sx={{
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
                {roleInfo.label}
              </Box>
            </Box>
            <MenuItem onClick={() => { navigate('/profile'); handleMenuClose(); }} sx={{ py: 1, fontSize: '0.8125rem' }}>
              <FiUser style={{ marginRight: 12 }} /> Profile
            </MenuItem>
            <MenuItem onClick={() => { navigate('/settings'); handleMenuClose(); }} sx={{ py: 1, fontSize: '0.8125rem' }}>
              <FiSettings style={{ marginRight: 12 }} /> Settings
            </MenuItem>
            <Divider />
            <MenuItem onClick={() => { logout(); handleMenuClose(); navigate('/login'); }} sx={{ color: 'error.main', py: 1, fontSize: '0.8125rem' }}>
              <FiLogOut style={{ marginRight: 12 }} /> Logout
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
