import React, { useState } from 'react';
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  CircularProgress,
  useTheme,
  Alert,
  Link as MuiLink,
} from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { FiMail, FiLock, FiKey, FiArrowLeft } from 'react-icons/fi';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const theme = useTheme();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    otp: '',
    newPassword: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authAPI.forgotPassword({ email: formData.email });
      toast.success('OTP generated successfully (logged to console in dev)!');
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authAPI.resetPassword({
        email: formData.email,
        otp: formData.otp,
        newPassword: formData.newPassword,
      });
      toast.success('Password reset successful!');
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const sideShowcase = (
    <Box
      sx={{
        flex: 1,
        display: { xs: 'none', lg: 'flex' },
        flexDirection: 'column',
        justifyContent: 'space-between',
        p: 6,
        background: 'linear-gradient(135deg, #1E3A8A 0%, #0F172A 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box display="flex" alignItems="center" gap={1.5}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 1,
            backgroundColor: '#F59E0B',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#0F172A',
            fontWeight: 800,
            fontSize: '1.3rem',
          }}
        >
          AF
        </Box>
        <Typography variant="h5" sx={{ fontWeight: 800, color: 'white' }}>
          AssetFlow
        </Typography>
      </Box>
      <Box sx={{ maxWidth: 480, my: 'auto' }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 800,
            color: 'white',
            letterSpacing: '-0.02em',
            lineHeight: 1.2,
            mb: 3,
          }}
        >
          Recover your access.
        </Typography>
        <Typography variant="body1" sx={{ color: '#94A3B8', lineHeight: 1.6 }}>
          We will generate a secure authentication code to let you set a new password and regain access to the asset management workspace.
        </Typography>
      </Box>
      <Typography variant="caption" sx={{ color: '#475569' }}>
        &copy; 2026 AssetFlow Systems. All rights reserved.
      </Typography>
    </Box>
  );

  if (step === 3) {
    return (
      <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0F172A' }}>
        {sideShowcase}
        <Box sx={{ width: { xs: '100%', lg: '500px' }, display: 'flex', justifyContent: 'center', alignItems: 'center', p: 3 }}>
          <Card sx={{ width: '100%', maxWidth: 400, p: 4, borderRadius: 1, backgroundColor: '#1E293B', borderColor: '#334155' }}>
            <Box textAlign="center" mb={4}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: 'success.main', mb: 1 }}>
                ✓ Reset Successful
              </Typography>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                Your password has been successfully modified.
              </Typography>
            </Box>
            <Button
              component={Link}
              to="/login"
              variant="contained"
              fullWidth
              sx={{
                py: 1.5,
                borderRadius: 1,
                backgroundColor: '#F59E0B',
                color: '#0F172A',
                fontWeight: 700,
                '&:hover': { backgroundColor: '#D97706' },
              }}
            >
              Back to Sign In
            </Button>
          </Card>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0F172A' }}>
      {sideShowcase}
      <Box sx={{ width: { xs: '100%', lg: '500px' }, display: 'flex', justifyContent: 'center', alignItems: 'center', p: 3 }}>
        <Card sx={{ width: '100%', maxWidth: 400, p: 4, borderRadius: 1, backgroundColor: '#1E293B', borderColor: '#334155' }}>
          <Box textAlign="center" mb={4}>
            <Typography variant="h5" sx={{ fontWeight: 800, color: 'white', mb: 1 }}>
              {step === 1 ? 'Recover Password' : 'Enter Reset Details'}
            </Typography>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>
              {step === 1
                ? "Enter your work email address and we'll generate an OTP."
                : 'Enter the verification OTP and new password.'}
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 1 }}>{error}</Alert>}

          {step === 1 ? (
            <form onSubmit={handleRequestOTP}>
              <Box display="flex" flexDirection="column" gap={2.5}>
                <Box>
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mb: 1, fontWeight: 600, textTransform: 'uppercase' }}>
                    Work Email
                  </Typography>
                  <TextField
                    fullWidth
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="jane.doe@assetflow.com"
                    InputProps={{
                      startAdornment: <FiMail style={{ color: '#64748B', marginRight: 10 }} size={16} />,
                      sx: { color: 'white', bgcolor: '#0F172A' },
                    }}
                  />
                </Box>
                <Button
                  fullWidth
                  type="submit"
                  disabled={loading}
                  sx={{
                    py: 1.5,
                    borderRadius: 1,
                    backgroundColor: '#F59E0B',
                    color: '#0F172A',
                    fontWeight: 700,
                    '&:hover': { backgroundColor: '#D97706' },
                  }}
                >
                  {loading ? <CircularProgress size={20} color="inherit" /> : 'Send OTP'}
                </Button>
                <Box textAlign="center">
                  <MuiLink component={Link} to="/login" sx={{ color: '#94A3B8', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: 0.5, textDecoration: 'none' }}>
                    <FiArrowLeft /> Back to Login
                  </MuiLink>
                </Box>
              </Box>
            </form>
          ) : (
            <form onSubmit={handleResetPassword}>
              <Box display="flex" flexDirection="column" gap={2}>
                <Box>
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mb: 1, fontWeight: 600, textTransform: 'uppercase' }}>
                    OTP Code
                  </Typography>
                  <TextField
                    fullWidth
                    name="otp"
                    value={formData.otp}
                    onChange={handleChange}
                    placeholder="123456"
                    InputProps={{
                      startAdornment: <FiKey style={{ color: '#64748B', marginRight: 10 }} size={16} />,
                      sx: { color: 'white', bgcolor: '#0F172A' },
                    }}
                  />
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mb: 1, fontWeight: 600, textTransform: 'uppercase' }}>
                    New Password
                  </Typography>
                  <TextField
                    fullWidth
                    name="newPassword"
                    type="password"
                    value={formData.newPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    InputProps={{
                      startAdornment: <FiLock style={{ color: '#64748B', marginRight: 10 }} size={16} />,
                      sx: { color: 'white', bgcolor: '#0F172A' },
                    }}
                  />
                </Box>
                <Button
                  fullWidth
                  type="submit"
                  disabled={loading}
                  sx={{
                    py: 1.5,
                    borderRadius: 1,
                    backgroundColor: '#F59E0B',
                    color: '#0F172A',
                    fontWeight: 700,
                    '&:hover': { backgroundColor: '#D97706' },
                  }}
                >
                  {loading ? <CircularProgress size={20} color="inherit" /> : 'Reset Password'}
                </Button>
              </Box>
            </form>
          )}
        </Card>
      </Box>
    </Box>
  );
};

export default ForgotPassword;
