import React, { useState } from 'react';
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  FormControlLabel,
  Checkbox,
  Link as MuiLink,
  CircularProgress,
  useTheme,
  Alert,
} from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiLock, FiMail, FiShield } from 'react-icons/fi';

const Login = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide email and password');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await login({ email, password });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials or connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#0F172A',
      }}
    >
      {/* Left Panel - Brand Showcase */}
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
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '-20%',
            right: '-20%',
            width: '60%',
            height: '60%',
            background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, rgba(0,0,0,0) 70%)',
            borderRadius: '50%',
          }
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

        <Box sx={{ maxWidth: 480, my: 'auto', zIndex: 1 }}>
          <Box
            sx={{
              display: 'inline-block',
              px: 1.5,
              py: 0.5,
              borderRadius: 100,
              fontSize: '11px',
              fontWeight: 700,
              color: '#FBBF24',
              backgroundColor: 'rgba(245,158,11,0.1)',
              border: '1px solid rgba(245,158,11,0.2)',
              mb: 3,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Enterprise Edition
          </Box>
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
            Master your global assets.
          </Typography>
          <Typography variant="body1" sx={{ color: '#94A3B8', lineHeight: 1.6 }}>
            Secure, intelligent, and comprehensive enterprise asset management. Access your executive dashboard to command the flow.
          </Typography>
        </Box>

        <Box display="flex" gap={4} sx={{ color: '#64748B', fontSize: '12px' }}>
          <Box display="flex" alignItems="center" gap={1}>
            <FiShield size={16} style={{ color: '#F59E0B' }} /> SOC 2 Type II Certified
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            <FiLock size={16} style={{ color: '#F59E0B' }} /> End-to-End Encrypted
          </Box>
        </Box>
      </Box>

      {/* Right Panel - Login Card Form */}
      <Box
        sx={{
          width: { xs: '100%', lg: '500px' },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          p: { xs: 3, sm: 6 },
          backgroundColor: '#0F172A',
        }}
      >
        <Card
          sx={{
            width: '100%',
            maxWidth: 400,
            p: 4,
            borderRadius: 1,
            backgroundColor: '#1E293B',
            borderColor: '#334155',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          }}
        >
          <Box textAlign="center" mb={4}>
            <Typography variant="h5" sx={{ fontWeight: 800, color: 'white', mb: 1 }}>
              Welcome back
            </Typography>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>
              Please enter your credentials to access the portal.
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 1 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <Box display="flex" flexDirection="column" gap={2.5}>
              <Box>
                <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, display: 'block', mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Work Email
                </Typography>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="jane.doe@assetflow.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  InputProps={{
                    startAdornment: <FiMail style={{ color: '#64748B', marginRight: 10 }} size={16} />,
                    sx: { 
                      color: 'white', 
                      bgcolor: '#0F172A',
                      '& input': {
                        '&:-webkit-autofill': {
                          WebkitBoxShadow: '0 0 0 100px #0F172A inset !important',
                          WebkitTextFillColor: 'white !important',
                        }
                      }
                    },
                  }}
                />
              </Box>

              <Box>
                <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, display: 'block', mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Password
                </Typography>
                <TextField
                  fullWidth
                  type="password"
                  variant="outlined"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  InputProps={{
                    startAdornment: <FiLock style={{ color: '#64748B', marginRight: 10 }} size={16} />,
                    sx: { 
                      color: 'white', 
                      bgcolor: '#0F172A',
                      '& input': {
                        '&:-webkit-autofill': {
                          WebkitBoxShadow: '0 0 0 100px #0F172A inset !important',
                          WebkitTextFillColor: 'white !important',
                        }
                      }
                    },
                  }}
                />
              </Box>

              <Box display="flex" justifyContent="space-between" alignItems="center">
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      sx={{ color: '#475569', '&.Mui-checked': { color: '#F59E0B' } }}
                    />
                  }
                  label={<Typography variant="body2" sx={{ color: '#94A3B8' }}>Remember me</Typography>}
                />
                <MuiLink
                  component={Link}
                  to="/forgot-password"
                  sx={{
                    color: '#F59E0B',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' }
                  }}
                >
                  Forgot password?
                </MuiLink>
              </Box>

              <Button
                fullWidth
                type="submit"
                variant="contained"
                disabled={loading}
                sx={{
                  py: 1.5,
                  borderRadius: 1,
                  backgroundColor: '#F59E0B',
                  color: '#0F172A',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  boxShadow: 'none',
                  '&:hover': {
                    backgroundColor: '#D97706',
                    boxShadow: 'none',
                  },
                  '&.Mui-disabled': {
                    backgroundColor: '#475569',
                    color: '#94A3B8',
                  }
                }}
              >
                {loading ? <CircularProgress size={20} color="inherit" /> : 'Secure Sign In'}
              </Button>
            </Box>
          </form>
        </Card>

        <Box mt={4} textAlign="center">
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            Need access?{' '}
            <MuiLink
              component={Link}
              to="/register"
              sx={{ color: 'white', fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
            >
              Register as a new employee
            </MuiLink>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Login;
