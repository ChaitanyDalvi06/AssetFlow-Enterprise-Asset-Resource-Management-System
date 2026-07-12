import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  CircularProgress,
  useTheme,
  Alert,
  MenuItem,
  InputAdornment,
  Link as MuiLink,
} from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { departmentsAPI } from '../../services/api';
import { FiUser, FiMail, FiLock, FiBriefcase, FiAlertCircle } from 'react-icons/fi';

const Register = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('');
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const res = await departmentsAPI.getAll({ status: 'Active' });
        if (res.data.success) {
          setDepartments(res.data.departments || []);
        }
      } catch (err) {
        console.error('Error fetching departments:', err);
      }
    };
    fetchDepts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill in all required fields');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await register({
        name,
        email,
        password,
        department: department || undefined
      });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating account');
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
      {/* Left Panel */}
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
            Precision and authority in every asset tracked.
          </Typography>
          <Typography variant="body1" sx={{ color: '#94A3B8', lineHeight: 1.6 }}>
            Join our enterprise asset workspace. Set up your employee profile and access allocated equipment, request transfers, and report maintenance instantly.
          </Typography>
        </Box>

        <Typography variant="caption" sx={{ color: '#475569' }}>
          &copy; 2026 AssetFlow Systems. All rights reserved.
        </Typography>
      </Box>

      {/* Right Panel */}
      <Box
        sx={{
          width: { xs: '100%', lg: '550px' },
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
            maxWidth: 450,
            p: 4,
            borderRadius: 1,
            backgroundColor: '#1E293B',
            borderColor: '#334155',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          }}
        >
          <Box textAlign="center" mb={4}>
            <Typography variant="h5" sx={{ fontWeight: 800, color: 'white', mb: 1 }}>
              Employee Registration
            </Typography>
            <Typography variant="body2" sx={{ color: '#94A3B8' }}>
              Please provide your details to establish your enterprise profile.
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 1 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <Box display="flex" flexDirection="column" gap={2}>
              <Box>
                <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Full Name
                </Typography>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  InputProps={{
                    startAdornment: <FiUser style={{ color: '#64748B', marginRight: 10 }} size={16} />,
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
                <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Department
                </Typography>
                <TextField
                  fullWidth
                  select
                  variant="outlined"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  InputProps={{
                    startAdornment: <FiBriefcase style={{ color: '#64748B', marginRight: 10 }} size={16} />,
                    sx: { color: 'white', bgcolor: '#0F172A' },
                  }}
                  SelectProps={{
                    displayEmpty: true,
                    MenuProps: {
                      PaperProps: {
                        sx: { bgcolor: '#1E293B', color: 'white', '& .MuiMenuItem-root:hover': { bgcolor: '#334155' } },
                      },
                    },
                  }}
                >
                  <MenuItem value="">Select your department</MenuItem>
                  {departments.map((dept) => (
                    <MenuItem key={dept._id} value={dept._id}>
                      {dept.name} ({dept.code})
                    </MenuItem>
                  ))}
                </TextField>
              </Box>

              <Box>
                <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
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
                <Typography variant="caption" sx={{ color: '#94A3B8', fontWeight: 600, display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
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

              <Box
                sx={{
                  bgcolor: 'rgba(59,130,246,0.08)',
                  border: '1px solid rgba(59,130,246,0.15)',
                  borderRadius: 1,
                  p: 2,
                  my: 1,
                }}
              >
                <Typography variant="body2" sx={{ color: '#93C5FD', display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                  <FiAlertCircle size={20} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>
                    Registering will create an <strong>Employee</strong> account. Administrative roles are assigned exclusively by system administrators post-registration.
                  </span>
                </Typography>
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
                {loading ? <CircularProgress size={20} color="inherit" /> : 'Create Account'}
              </Button>
            </Box>
          </form>
        </Card>

        <Box mt={4} textAlign="center">
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            Already registered?{' '}
            <MuiLink
              component={Link}
              to="/login"
              sx={{ color: 'white', fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
            >
              Sign in here
            </MuiLink>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Register;
