import React, { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  Typography,
  Box,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
} from '@mui/material';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  Legend, 
  Cell 
} from 'recharts';
import { reportsAPI } from '../../services/api';
import { FiDownload, FiInfo, FiTrendingUp } from 'react-icons/fi';

const COLORS = ['#1D4ED8', '#2563EB', '#60A5FA', '#93C5FD', '#BFDBFE'];

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState(null);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await reportsAPI.getAnalytics();
      if (res.data.success) {
        setReportData(res.data.report);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleExportCSV = () => {
    if (!reportData) return;
    // Simple download logic mock
    const csvContent = "data:text/csv;charset=utf-8,Category,Total Count,Cost\n" + 
      reportData.maintenanceByCategory.map(c => `"${c.categoryName}",${c.count},${c.totalCost}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "AssetFlow_Analytics_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  const { utilizationRate = 0, deptSummary = [], maintenanceByCategory = [], nearingRetirement = [] } = reportData || {};

  const formatRupee = (value) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>Reports & Analytics</Typography>
          <Typography variant="body2" color="text.secondary">Comprehensive operational reports and lifecycle metrics.</Typography>
        </Box>
        <Button variant="outlined" startIcon={<FiDownload />} onClick={handleExportCSV}>
          Export CSV Report
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* KPI Cards */}
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
              Asset Utilization Rate
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 800 }}>{utilizationRate.toFixed(1)}%</Typography>
            <Box display="flex" alignItems="center" gap={0.5}>
              <FiTrendingUp style={{ color: '#10B981' }} />
              <Typography variant="caption" color="success.main" sx={{ fontWeight: 600 }}>Active deployment</Typography>
            </Box>
          </Card>
        </Grid>

        {/* Maintenance Cost by Category */}
        <Grid item xs={12} md={8}>
          <Card sx={{ p: 3, height: 320 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2 }}>Maintenance Cost By Category</Typography>
            <Box sx={{ width: '100%', height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={maintenanceByCategory}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="categoryName" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
                  <ChartTooltip />
                  <Bar dataKey="totalCost" name="Total Repair Cost (₹)" fill="#2563EB" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Card>
        </Grid>

        {/* Department allocations summary */}
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 3 }}>Department Allocation Summary</Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Department</TableCell>
                    <TableCell>Total Assets</TableCell>
                    <TableCell>Allocated</TableCell>
                    <TableCell>Available</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {deptSummary.map((d) => (
                    <TableRow key={d.departmentName}>
                      <TableCell sx={{ fontWeight: 600 }}>{d.departmentName}</TableCell>
                      <TableCell>{d.total}</TableCell>
                      <TableCell>{d.allocated}</TableCell>
                      <TableCell>{d.available}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>

        {/* Nearing Retirement list */}
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 3 }}>Assets Nearing Retirement</Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Asset Tag</TableCell>
                    <TableCell>Asset Name</TableCell>
                    <TableCell>Condition</TableCell>
                    <TableCell>Acquired Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {nearingRetirement.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center">No assets nearing retirement</TableCell>
                    </TableRow>
                  ) : (
                    nearingRetirement.map((a) => (
                      <TableRow key={a._id}>
                        <TableCell sx={{ fontWeight: 700, fontFamily: 'monospace' }}>{a.assetTag}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{a.name}</TableCell>
                        <TableCell>
                          <Chip 
                            label={a.condition} 
                            size="small" 
                            color={a.condition === 'Poor' ? 'error' : 'warning'}
                            sx={{ borderRadius: 0.5, fontSize: '9px', fontWeight: 700 }}
                          />
                        </TableCell>
                        <TableCell>{new Date(a.acquisitionDate).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Reports;
