import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  Grid,
  Typography,
  Button,
  TextField,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Avatar,
  Divider,
  Alert,
} from '@mui/material';
import { bookingsAPI, assetsAPI } from '../../services/api';
import { FiCalendar, FiClock, FiPlus, FiAlertCircle, FiCheck, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const ResourceBooking = () => {
  const { user } = useAuth();
  
  const [bookings, setBookings] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(false);

  // Book Dialog
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    assetId: '',
    startTime: '',
    endTime: '',
    purpose: '',
  });

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await bookingsAPI.getAll();
      if (res.data.success) {
        setBookings(res.data.bookings || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchResources = async () => {
    try {
      const res = await bookingsAPI.getResources();
      if (res.data.success) {
        setResources(res.data.resources || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchResources();
  }, []);

  const handleBookSubmit = async () => {
    try {
      if (!form.assetId || !form.startTime || !form.endTime || !form.purpose) {
        toast.error('All fields are required');
        return;
      }

      // validate start/end
      const start = new Date(form.startTime);
      const end = new Date(form.endTime);
      if (start >= end) {
        toast.error('End time must be after start time');
        return;
      }

      const res = await bookingsAPI.create(form);
      if (res.data.success) {
        toast.success('Resource booked successfully!');
        setOpen(false);
        setForm({ assetId: '', startTime: '', endTime: '', purpose: '' });
        fetchBookings();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error booking resource');
    }
  };

  const handleCancelBooking = async (id) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await bookingsAPI.cancel(id, { cancelReason: 'Cancelled by User' });
        toast.success('Booking cancelled');
        fetchBookings();
      } catch (err) {
        toast.error('Failed to cancel booking');
      }
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Upcoming: 'primary',
      Ongoing: 'warning',
      Completed: 'success',
      Cancelled: 'default'
    };
    return colors[status] || 'default';
  };

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>Resource Booking</Typography>
          <Typography variant="body2" color="text.secondary">Time-slot scheduling for shared rooms, vehicles, and equipment.</Typography>
        </Box>
        <Button variant="contained" startIcon={<FiPlus />} onClick={() => setOpen(true)}>
          New Booking
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Left: Booking list */}
        <Grid item xs={12} md={8}>
          <Card sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 3 }}>Schedule Schedule</Typography>
            
            {bookings.length === 0 ? (
              <Box py={4} textAlign="center">
                <FiCalendar size={36} style={{ color: '#94A3B8', marginBottom: 12 }} />
                <Typography variant="body2" color="text.secondary">No bookings active.</Typography>
              </Box>
            ) : (
              <Box display="flex" flexDirection="column" gap={2}>
                {bookings.map((booking) => (
                  <Box 
                    key={booking._id}
                    sx={{
                      p: 2.5,
                      border: '1px solid #E2E8F0',
                      borderRadius: 1,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 2,
                    }}
                  >
                    <Box display="flex" gap={2}>
                      <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.main', width: 40, height: 40 }}>
                        <FiCalendar size={18} />
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {booking.asset?.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Purpose: {booking.purpose}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                          <FiClock /> {new Date(booking.startTime).toLocaleString()} &mdash; {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Typography>
                      </Box>
                    </Box>

                    <Box display="flex" alignItems="center" gap={2}>
                      <Chip 
                        label={booking.status} 
                        size="small" 
                        color={getStatusColor(booking.status)}
                        sx={{ borderRadius: 0.5, fontWeight: 700, fontSize: '10px' }}
                      />
                      {['Upcoming', 'Ongoing'].includes(booking.status) && (
                        <Button 
                          size="small" 
                          variant="outlined" 
                          color="error"
                          onClick={() => handleCancelBooking(booking._id)}
                          sx={{ fontSize: '0.7rem', py: 0.2 }}
                        >
                          Cancel
                        </Button>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </Card>
        </Grid>

        {/* Right: Available resources */}
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2.5 }}>Shared Resources</Typography>
            <Box display="flex" flexDirection="column" gap={2}>
              {resources.map((res) => (
                <Box 
                  key={res._id}
                  sx={{
                    p: 2,
                    border: '1px solid #E2E8F0',
                    borderRadius: 1,
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{res.name}</Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Tag: {res.assetTag}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Location: {res.location || 'Not Specified'}
                  </Typography>
                  <Button 
                    size="small" 
                    variant="text" 
                    onClick={() => { setForm({ ...form, assetId: res._id }); setOpen(true); }}
                    sx={{ mt: 1.5, p: 0, fontWeight: 700 }}
                  >
                    Quick Book
                  </Button>
                </Box>
              ))}
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Book Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle sx={{ fontWeight: 800 }}>Create Time-Slot Booking</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1, width: 360 }}>
          <TextField
            select
            label="Select Resource"
            fullWidth
            required
            value={form.assetId}
            onChange={(e) => setForm({ ...form, assetId: e.target.value })}
          >
            {resources.map((res) => (
              <MenuItem key={res._id} value={res._id}>
                {res.name} ({res.assetTag})
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Start Date & Time"
            fullWidth
            required
            type="datetime-local"
            InputLabelProps={{ shrink: true }}
            value={form.startTime}
            onChange={(e) => setForm({ ...form, startTime: e.target.value })}
          />

          <TextField
            label="End Date & Time"
            fullWidth
            required
            type="datetime-local"
            InputLabelProps={{ shrink: true }}
            value={form.endTime}
            onChange={(e) => setForm({ ...form, endTime: e.target.value })}
          />

          <TextField
            label="Purpose of Booking"
            fullWidth
            required
            value={form.purpose}
            onChange={(e) => setForm({ ...form, purpose: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button onClick={handleBookSubmit} variant="contained">Reserve Resource</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ResourceBooking;
