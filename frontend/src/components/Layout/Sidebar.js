import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Divider,
  Typography,
  Avatar,
  IconButton,
  Tooltip,
  useTheme,
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import {
  FiGrid,
  FiDatabase,
  FiRepeat,
  FiTool,
  FiCheckSquare,
  FiCalendar,
  FiBarChart2,
  FiLogOut,
  FiUsers,
} from 'react-icons/fi';

const Sidebar = ({ mobileOpen, onClose, drawerWidth }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, login } = useAuth();
  const theme = useTheme();
  const mode = theme.palette.mode;

  const menuItems = [
    { title: 'Dashboard', path: '/', icon: <FiGrid size={20} /> },
    { title: 'Asset Registry', path: '/assets', icon: <FiDatabase size={20} />, roles: ['asset_manager', 'department_head', 'employee'] },
    { title: 'Transfer Hub', path: '/transfers', icon: <FiRepeat size={20} />, roles: ['asset_manager', 'department_head', 'employee'] },
    { title: 'Service Desk', path: '/maintenance', icon: <FiTool size={20} />, roles: ['asset_manager', 'department_head', 'employee'] },
    { title: 'Audit & Compliance', path: '/audits', icon: <FiCheckSquare size={20} />, roles: ['admin', 'asset_manager'] },
    { title: 'Resource Booking', path: '/bookings', icon: <FiCalendar size={20} />, roles: ['department_head', 'employee'] },
    { title: 'Reports & Analytics', path: '/reports', icon: <FiBarChart2 size={20} />, roles: ['admin', 'asset_manager', 'department_head'] },
    { title: 'Organization Setup', path: '/org-setup', icon: <FiUsers size={20} />, roles: ['admin'] },
  ];

  const handleNavigation = (path) => {
    navigate(path);
    if (mobileOpen) onClose();
  };

  const handleQuickRoleSwitch = async (role) => {
    const mockCredentials = {
      admin: { email: 'admin@assetflow.com', password: 'password123' },
      asset_manager: { email: 'manager@assetflow.com', password: 'password123' },
      department_head: { email: 'head@assetflow.com', password: 'password123' },
      employee: { email: 'employee@assetflow.com', password: 'password123' }
    };
    try {
      await login(mockCredentials[role]);
      navigate('/');
    } catch (err) {
      console.error('Quick switch failed:', err);
    }
  };

  const getRoleLabel = (role) => {
    const labels = {
      admin: 'Administrator',
      asset_manager: 'Asset Manager',
      department_head: 'Dept Head',
      employee: 'Employee'
    };
    return labels[role] || 'Staff';
  };

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Brand Header */}
      <Box
        sx={{
          p: 3,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 1,
            backgroundColor: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 800,
            fontSize: '1.2rem',
          }}
        >
          AF
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2, color: 'text.primary' }}>
            AssetFlow
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Enterprise Edition
          </Typography>
        </Box>
      </Box>

      <Divider />

      {/* Main Navigation List */}
      <List sx={{ px: 2, py: 2, flexGrow: 1 }}>
        {menuItems.map((item) => {
          if (item.roles && (!user || !item.roles.includes(user.role))) {
            return null;
          }

          const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));

          return (
            <ListItem key={item.title} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                sx={{
                  borderRadius: 1,
                  py: 1,
                  px: 2,
                  backgroundColor: isActive ? 'primary.main' : 'transparent',
                  color: isActive ? 'white' : 'text.secondary',
                  position: 'relative',
                  '&:hover': {
                    backgroundColor: isActive ? 'primary.main' : 'action.hover',
                    color: isActive ? 'white' : 'text.primary',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                {/* 4px vertical performance stripe on the left edge if active */}
                {isActive && (
                  <Box
                    sx={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: 4,
                      backgroundColor: 'secondary.main',
                      borderRadius: '0 4px 4px 0',
                    }}
                  />
                )}
                <ListItemIcon sx={{ color: isActive ? 'white' : 'text.secondary', minWidth: 36 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    fontSize: '0.8125rem',
                    fontWeight: isActive ? 700 : 500,
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider />

      {/* User Footer Profile & Quick Switch */}
      <Box sx={{ p: 2, backgroundColor: 'background.default' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          <Avatar 
            sx={{ 
              width: 36, 
              height: 36, 
              bgcolor: 'primary.main', 
              fontSize: '0.875rem', 
              fontWeight: 700 
            }}
          >
            {user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'}
          </Avatar>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 700, noWrap: true, textOverflow: 'ellipsis', overflow: 'hidden' }}>
              {user?.name || 'Guest User'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700, display: 'block' }}>
              {user ? getRoleLabel(user.role) : 'Offline'}
            </Typography>
          </Box>
          <Tooltip title="Sign Out">
            <IconButton size="small" onClick={logout} sx={{ color: 'text.secondary' }}>
              <FiLogOut size={16} />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Demo switcher */}
        <Box sx={{ pt: 1, borderTop: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            Quick Switch:
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {['admin', 'asset_manager', 'department_head', 'employee'].map((r) => (
              <Box
                key={r}
                onClick={() => handleQuickRoleSwitch(r)}
                sx={{
                  px: 0.8,
                  py: 0.2,
                  borderRadius: 0.5,
                  fontSize: '9px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  border: '1px solid',
                  borderColor: user?.role === r ? 'primary.main' : 'divider',
                  backgroundColor: user?.role === r ? 'primary.main' : 'white',
                  color: user?.role === r ? 'white' : 'text.secondary',
                  '&:hover': {
                    borderColor: 'primary.main',
                  }
                }}
              >
                {r === 'asset_manager' ? 'MGR' : r === 'department_head' ? 'HED' : r.slice(0, 3).toUpperCase()}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: drawerWidth,
            background: mode === 'light' ? 'linear-gradient(180deg, #FFFFFF 0%, #EFF6FF 100%)' : 'linear-gradient(180deg, #1E293B 0%, #0F172A 100%)'
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: drawerWidth, 
            borderRight: '1px solid', 
            borderColor: 'divider',
            background: mode === 'light' ? 'linear-gradient(180deg, #FFFFFF 0%, #EFF6FF 100%)' : 'linear-gradient(180deg, #1E293B 0%, #0F172A 100%)'
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </>
  );
};

export default Sidebar;
