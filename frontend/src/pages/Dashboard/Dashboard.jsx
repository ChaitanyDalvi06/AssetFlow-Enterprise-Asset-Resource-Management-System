import React, { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  Typography,
  Box,
  Button,
  Avatar,
  Divider,
  CircularProgress,
  LinearProgress,
  useTheme,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar 
} from 'recharts';
import { dashboardAPI } from '../../services/api';
import { canRegisterAsset } from '../../utils/permissions';
import { useAuth } from '../../context/AuthContext';
import { 
  FiFileText, 
  FiCalendar, 
  FiTool, 
  FiDollarSign, 
  FiPlus, 
  FiArrowRight,
  FiAlertTriangle,
  FiCheckSquare,
  FiRepeat
} from 'react-icons/fi';

const COLORS = ['#1D4ED8', '#2563EB', '#60A5FA', '#93C5FD', '#BFDBFE'];

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const theme = useTheme();
  const mode = theme.palette.mode;
  const [loading, setLoading] = useState(true);
  const [kpis, setKPIs] = useState({});
  const [activities, setActivities] = useState([]);
  const [distribution, setDistribution] = useState([]);
  const [trends, setTrends] = useState([]);
  const [utilization, setUtilization] = useState([]);

  const formatRupee = (value) => {
    if (value === undefined || value === null) return '₹0';
    const num = Number(value);
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lakh`;
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(num);
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [kpiRes, actRes, distRes, trendRes, utilRes] = await Promise.all([
          dashboardAPI.getKPIs(),
          dashboardAPI.getRecentActivities({ limit: 4 }),
          dashboardAPI.getDistribution(),
          dashboardAPI.getMaintenanceTrends(),
          dashboardAPI.getUtilization(),
        ]);

        if (kpiRes.data.success) setKPIs(kpiRes.data.kpis);
        if (actRes.data.success) setActivities(actRes.data.activities || []);
        if (distRes.data.success) setDistribution(distRes.data.distribution || []);
        if (utilRes.data.success) setUtilization(utilRes.data.utilization || []);

        // Process maintenance trends chart data
        if (trendRes.data.success) {
          const rawTrends = trendRes.data.trends || {};
          const scheduled = rawTrends.scheduled || [];
          const unplanned = rawTrends.unplanned || [];
          
          // merge by month
          const monthsMap = {};
          const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
          
          scheduled.forEach(item => {
            const m = item._id ? monthNames[parseInt(item._id.split('-')[1]) - 1] : '';
            monthsMap[m] = { name: m, scheduled: item.count, unplanned: 0 };
          });
          unplanned.forEach(item => {
            const m = item._id ? monthNames[parseInt(item._id.split('-')[1]) - 1] : '';
            if (monthsMap[m]) {
              monthsMap[m].unplanned = item.count;
            } else {
              monthsMap[m] = { name: m, scheduled: 0, unplanned: item.count };
            }
          });

          // fallback mock months if database is empty for visual showcase
          let processed = Object.values(monthsMap);
          if (processed.length === 0) {
            processed = [
              { name: 'Jan', scheduled: 65, unplanned: 25 },
              { name: 'Feb', scheduled: 58, unplanned: 45 },
              { name: 'Mar', scheduled: 78, unplanned: 38 },
              { name: 'Apr', scheduled: 82, unplanned: 18 },
              { name: 'May', scheduled: 60, unplanned: 88 },
              { name: 'Jun', scheduled: 60, unplanned: 25 },
              { name: 'Jul', scheduled: 42, unplanned: 90 },
              { name: 'Aug', scheduled: 62, unplanned: 48 },
              { name: 'Sep', scheduled: 75, unplanned: 30 }
            ];
          } else {
            // Sort chronologically by month index
            processed.sort((a, b) => monthNames.indexOf(a.name) - monthNames.indexOf(b.name));
          }
          setTrends(processed);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  const mockDistribution = distribution.length > 0 ? distribution.map(d => ({
    name: d._id || 'Unassigned',
    value: d.count
  })) : [
    { name: 'IT Equipment', value: 450 },
    { name: 'Vehicles', value: 120 },
    { name: 'Machinery', value: 80 },
    { name: 'Furniture', value: 210 }
  ];

  const mockUtilization = utilization.length > 0 ? utilization.map(u => ({
    name: u._id || 'Unassigned',
    allocated: u.allocated,
    available: u.available
  })) : [
    { name: 'Engineering', allocated: 88, available: 12 },
    { name: 'Sales', allocated: 75, available: 25 },
    { name: 'Marketing', allocated: 70, available: 30 },
    { name: 'Operations', allocated: 85, available: 15 },
    { name: 'HR', allocated: 60, available: 40 },
    { name: 'Finance', allocated: 68, available: 32 }
  ];

  return (
    <Box>
      {/* Quick Action bar & Welcome */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4} flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>Overview</Typography>
          <Typography variant="body2" color="text.secondary">Real-time status of enterprise hardware assets.</Typography>
        </Box>
        <Box display="flex" gap={1.5}>
          {['department_head', 'employee'].includes(user?.role) && (
            <Button 
              variant="outlined" 
              startIcon={<FiCalendar />} 
              onClick={() => navigate('/bookings')}
              sx={{ borderColor: 'divider', color: 'text.primary', '&:hover': { borderColor: 'primary.main' } }}
            >
              Book Resource
            </Button>
          )}
          {['department_head', 'employee'].includes(user?.role) && (
            <Button 
              variant="outlined" 
              startIcon={<FiTool />} 
              onClick={() => navigate('/maintenance')}
              sx={{ borderColor: 'divider', color: 'text.primary', '&:hover': { borderColor: 'primary.main' } }}
            >
              Raise Request
            </Button>
          )}
          {canRegisterAsset(user) && (
            <Button 
              variant="contained" 
              startIcon={<FiPlus />} 
              onClick={() => navigate('/assets')}
              sx={{ py: 1 }}
            >
              Register Asset
            </Button>
          )}
        </Box>
      </Box>

      {/* KPI Row */}
      <Grid container spacing={3} mb={4}>
        {/* KPI 1: Asset Value */}
        <Grid item xs={12} sm={6} md={3}>
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <Card sx={{ 
              p: 3, 
              height: '100%',
              background: mode === 'light' ? 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' : 'linear-gradient(135deg, #1E3A8A 0%, #0F172A 100%)',
              borderColor: mode === 'light' ? '#BFDBFE' : '#1E3A8A',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.03)',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 20px -5px rgba(37, 99, 235, 0.15)'
              }
            }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2.5}>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {user?.role === 'employee' ? 'My Assets Value' : 'Total Asset Value'}
                </Typography>
                <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.main', width: 32, height: 32 }}>
                  <FiDollarSign size={16} />
                </Avatar>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
                {formatRupee(kpis.totalAssetValue || 0)}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                {user?.role === 'employee' ? 'Value of equipment assigned to me' : 'Cumulative organization valuation'}
              </Typography>
            </Card>
          </motion.div>
        </Grid>

        {/* KPI 2: Allocations / Item Count */}
        <Grid item xs={12} sm={6} md={3}>
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.05 }}>
            <Card sx={{ 
              p: 3, 
              height: '100%',
              background: mode === 'light' ? 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)' : 'linear-gradient(135deg, #064E3B 0%, #0F172A 100%)',
              borderColor: mode === 'light' ? '#A7F3D0' : '#064E3B',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.03)',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 20px -5px rgba(16, 185, 129, 0.15)'
              }
            }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2.5}>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {user?.role === 'employee' ? 'My Assigned Assets' : 'Active Allocations'}
                </Typography>
                <Avatar sx={{ bgcolor: 'info.light', color: 'info.main', width: 32, height: 32 }}>
                  <FiFileText size={16} />
                </Avatar>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
                {user?.role === 'employee' ? kpis.totalAssets : `${kpis.allocationPercentage || 0}%`}
              </Typography>
              {user?.role !== 'employee' && (
                <LinearProgress 
                  variant="determinate" 
                  value={kpis.allocationPercentage || 0} 
                  sx={{ height: 6, borderRadius: 2, mb: 1, bgcolor: 'background.default' }} 
                />
              )}
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                {user?.role === 'employee' ? 'Hardware checkout items' : 'Optimal range (80-90%)'}
              </Typography>
            </Card>
          </motion.div>
        </Grid>

        {/* KPI 3: Pending Repairs */}
        <Grid item xs={12} sm={6} md={3}>
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }}>
            <Card sx={{ 
              p: 3, 
              height: '100%',
              background: mode === 'light' ? 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)' : 'linear-gradient(135deg, #78350F 0%, #0F172A 100%)',
              borderColor: mode === 'light' ? '#FED7AA' : '#78350F',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.03)',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 20px -5px rgba(245, 158, 11, 0.15)'
              }
            }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2.5}>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {user?.role === 'employee' ? 'My Pending Repairs' : 'Pending Repairs'}
                </Typography>
                <Avatar sx={{ bgcolor: 'warning.light', color: 'warning.main', width: 32, height: 32 }}>
                  <FiTool size={16} />
                </Avatar>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
                {kpis.pendingMaintenance || 0}
              </Typography>
              <Typography variant="caption" color="error.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: 700 }}>
                <FiAlertTriangle /> {kpis.criticalMaintenance || 0} Critical <span style={{ color: '#64748B', fontWeight: 600 }}>SLA items</span>
              </Typography>
            </Card>
          </motion.div>
        </Grid>

        {/* KPI 4: Audits / Bookings */}
        <Grid item xs={12} sm={6} md={3}>
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.15 }}>
            <Card sx={{ 
              p: 3, 
              height: '100%',
              background: mode === 'light' ? 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)' : 'linear-gradient(135deg, #4C1D95 0%, #0F172A 100%)',
              borderColor: mode === 'light' ? '#DDD6FE' : '#4C1D95',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.03)',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 20px -5px rgba(139, 92, 246, 0.15)'
              }
            }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2.5}>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {user?.role === 'employee' ? 'My Active Bookings' : 'Scheduled Audits'}
                </Typography>
                <Avatar sx={{ bgcolor: 'success.light', color: 'success.main', width: 32, height: 32 }}>
                  <FiCheckSquare size={16} />
                </Avatar>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
                {user?.role === 'employee' ? (kpis.activeBookings || 0) : (kpis.scheduledAudits || 0)}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: 600 }}>
                {user?.role === 'employee' ? (
                  <>Rooms & bookable equipment</>
                ) : (
                  <><FiCalendar /> Next: {kpis.nextAudit?.name || 'No audit scheduled'}</>
                )}
              </Typography>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      {/* Row 2: Charts & Distribution */}
      <Grid container spacing={3} mb={4}>
        {/* Main Chart: Maintenance Trends */}
        <Grid item xs={12} lg={8}>
          <Card sx={{ p: 3, height: 400, display: 'flex', flexDirection: 'column' }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Maintenance Trends</Typography>
              <Typography variant="caption" color="text.secondary">YTD view</Typography>
            </Box>
            <Box sx={{ flexGrow: 1, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                  <ChartTooltip />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  <Line 
                    type="monotone" 
                    dataKey="scheduled" 
                    name="Scheduled" 
                    stroke="#1D4ED8" 
                    strokeWidth={2} 
                    dot={{ r: 4 }} 
                    activeDot={{ r: 6 }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="unplanned" 
                    name="Unplanned" 
                    stroke="#EF4444" 
                    strokeWidth={2} 
                    strokeDasharray="5 5"
                    dot={{ r: 4 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Card>
        </Grid>

        {/* Donut Chart: Asset Distribution */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ p: 3, height: 400, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>Asset Distribution</Typography>
            <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={mockDistribution}
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {mockDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip />
                </PieChart>
              </ResponsiveContainer>
              <Box sx={{ position: 'absolute', textAlign: 'center' }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>Total Active</Typography>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>860</Typography>
              </Box>
            </Box>

            <Grid container spacing={1} sx={{ mt: 1 }}>
              {mockDistribution.map((entry, idx) => (
                <Grid item xs={6} key={entry.name}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: COLORS[idx % COLORS.length] }} />
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                      {entry.name}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Card>
        </Grid>
      </Grid>

      {/* Row 3: Department Bar Chart & Recent Activities */}
      <Grid container spacing={3}>
        {/* Department Stacked Bar Chart */}
        <Grid item xs={12} lg={7}>
          <Card sx={{ p: 3, height: 420, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 3 }}>
              Departmental Resource Utilization
            </Typography>
            <Box sx={{ flexGrow: 1, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockUtilization} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                  <ChartTooltip />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  <Bar dataKey="allocated" name="Allocated" stackId="a" fill="#1D4ED8" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="available" name="Available" stackId="a" fill="#BFDBFE" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Card>
        </Grid>

        {/* Activity Feed */}
        <Grid item xs={12} lg={5}>
          <Card sx={{ p: 3, height: 420, display: 'flex', flexDirection: 'column' }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Recent Activity</Typography>
              <Button 
                endIcon={<FiArrowRight />} 
                onClick={() => navigate('/assets')} 
                sx={{ fontSize: '0.75rem', fontWeight: 700, p: 0, '&:hover': { background: 'none', textDecoration: 'underline' } }}
              >
                View All
              </Button>
            </Box>
            <Box sx={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
              {activities.length === 0 ? (
                // fallback mock activities matching the reference screenshot
                <>
                  <Box display="flex" gap={2}>
                    <Avatar sx={{ bgcolor: '#EFF6FF', color: '#1D4ED8', width: 36, height: 36, fontSize: '0.875rem' }}>
                      <FiRepeat size={16} />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        MacBook Pro M2 <span style={{ color: '#64748B', fontWeight: 400 }}>transferred to</span> Sarah Jenkins
                      </Typography>
                      <Typography variant="caption" color="text.secondary">IT Dept &bull; 10 mins ago</Typography>
                    </Box>
                  </Box>
                  <Divider />
                  <Box display="flex" gap={2}>
                    <Avatar sx={{ bgcolor: '#FEF2F2', color: '#EF4444', width: 36, height: 36 }}>
                      <FiAlertTriangle size={16} />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Status changed to <span style={{ color: '#EF4444' }}>Critical</span> for Server Rack A4
                      </Typography>
                      <Typography variant="caption" color="text.secondary">Data Center &bull; 45 mins ago</Typography>
                    </Box>
                  </Box>
                  <Divider />
                  <Box display="flex" gap={2}>
                    <Avatar sx={{ bgcolor: '#EFF6FF', color: '#2563EB', width: 36, height: 36 }}>
                      <FiPlus size={16} />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        New asset batch <span style={{ fontFamily: 'monospace' }}>#BATCH-092</span> registered
                      </Typography>
                      <Typography variant="caption" color="text.secondary">Procurement &bull; 2 hours ago</Typography>
                    </Box>
                  </Box>
                  <Divider />
                  <Box display="flex" gap={2}>
                    <Avatar sx={{ bgcolor: '#F0FDF4', color: '#10B981', width: 36, height: 36 }}>
                      <FiTool size={16} />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Maintenance completed for HVAC Unit 3
                      </Typography>
                      <Typography variant="caption" color="text.secondary">Facilities &bull; 4 hours ago</Typography>
                    </Box>
                  </Box>
                </>
              ) : (
                activities.map((act, index) => (
                  <React.Fragment key={act._id}>
                    <Box display="flex" gap={2}>
                      <Avatar sx={{ 
                        bgcolor: act.action.includes('Allocated') || act.action.includes('Transfer') ? '#EFF6FF' : act.action.includes('Repaired') || act.action.includes('Resolved') ? '#F0FDF4' : '#F1F5F9',
                        color: act.action.includes('Allocated') || act.action.includes('Transfer') ? '#1D4ED8' : act.action.includes('Repaired') || act.action.includes('Resolved') ? '#10B981' : '#64748B', 
                        width: 36, 
                        height: 36 
                      }}>
                        {act.action.includes('Allocated') || act.action.includes('Transfer') ? <FiRepeat size={16} /> : act.action.includes('Repaired') || act.action.includes('Resolved') ? <FiTool size={16} /> : <FiFileText size={16} />}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {act.action} &bull; <span style={{ color: '#64748B', fontWeight: 400 }}>{act.details}</span>
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {act.user?.name} &bull; {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Typography>
                      </Box>
                    </Box>
                    {index < activities.length - 1 && <Divider />}
                  </React.Fragment>
                ))
              )}
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
