import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Divider,
  Link,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Google as GoogleIcon } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

function Login() {
  const { login, signup } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let result;
      if (isSignup) {
        if (!formData.name.trim()) {
          throw new Error('Please enter your name');
        }
        result = await signup(formData.name, formData.email, formData.password);
      } else {
        result = await login(formData.email, formData.password);
      }

      if (!result.success) {
        throw new Error(result.error || 'Authentication failed');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    login('user@gmail.com', 'google-auth');
  };

  const textFieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2.5,
      bgcolor: '#F8F9FC',
      '& fieldset': {
        borderColor: '#E0E3EB',
      },
      '&:hover fieldset': {
        borderColor: '#C5C9D6',
      },
      '&.Mui-focused fieldset': {
        borderColor: '#6C5CE7',
        borderWidth: 1.5,
      },
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: '#6C5CE7',
    },
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #F8F9FC 0%, #EDE7FF 50%, #F0EDFF 100%)',
        WebkitAppRegion: 'drag',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background decoration */}
      <Box
        sx={{
          position: 'absolute',
          top: -100,
          right: -100,
          width: 300,
          height: 300,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(108,92,231,0.08) 0%, transparent 70%)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: -80,
          left: -80,
          width: 250,
          height: 250,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,184,148,0.06) 0%, transparent 70%)',
        }}
      />

      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 420,
          p: 5,
          borderRadius: 4,
          border: '1px solid rgba(108,92,231,0.1)',
          bgcolor: 'rgba(255,255,255,0.9)',
          backdropFilter: 'blur(20px)',
          WebkitAppRegion: 'no-drag',
          boxShadow: '0 8px 40px rgba(108,92,231,0.08)',
        }}
      >
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              background: 'linear-gradient(135deg, #6C5CE7 0%, #A29BFE 100%)',
              borderRadius: 3,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2.5,
              boxShadow: '0 8px 24px rgba(108,92,231,0.3)',
            }}
          >
            <Typography sx={{ color: 'white', fontWeight: 700, fontSize: 26 }}>
              V
            </Typography>
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, color: '#1A1A2E', fontSize: 22 }}>
            {isSignup ? 'Create your account' : 'Welcome back'}
          </Typography>
          <Typography sx={{ fontSize: 14, color: '#6B7280' }}>
            {isSignup
              ? 'Start your free trial of Voice Flow'
              : 'Sign in to continue with Voice Flow'}
          </Typography>
        </Box>

        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2.5,
              borderRadius: 2.5,
              '& .MuiAlert-icon': { alignItems: 'center' },
            }}
          >
            {error}
          </Alert>
        )}

        {/* Form */}
        <Box component="form" onSubmit={handleSubmit}>
          {isSignup && (
            <TextField
              fullWidth
              name="name"
              label="Full Name"
              value={formData.name}
              onChange={handleChange}
              margin="normal"
              required
              autoFocus={isSignup}
              sx={textFieldSx}
            />
          )}
          <TextField
            fullWidth
            name="email"
            label="Email address"
            type="email"
            value={formData.email}
            onChange={handleChange}
            margin="normal"
            required
            autoFocus={!isSignup}
            sx={textFieldSx}
          />
          <TextField
            fullWidth
            name="password"
            label="Password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            margin="normal"
            required
            sx={textFieldSx}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
            disableElevation
            sx={{
              mt: 2.5,
              py: 1.5,
              background: 'linear-gradient(135deg, #6C5CE7 0%, #A29BFE 100%)',
              color: '#fff',
              borderRadius: 2.5,
              fontWeight: 600,
              fontSize: 15,
              boxShadow: '0 4px 14px rgba(108,92,231,0.35)',
              '&:hover': {
                background: 'linear-gradient(135deg, #5A4BD1 0%, #8B7CF0 100%)',
                boxShadow: '0 6px 20px rgba(108,92,231,0.4)',
              },
              '&:disabled': {
                background: '#D1D5DB',
              },
            }}
          >
            {loading ? (
              <CircularProgress size={24} sx={{ color: 'white' }} />
            ) : isSignup ? (
              'Create Account'
            ) : (
              'Sign In'
            )}
          </Button>
        </Box>

        {/* Divider */}
        <Divider sx={{ my: 3, '&::before, &::after': { borderColor: '#E8EAF0' } }}>
          <Typography sx={{ fontSize: 12, color: '#9CA3AF', px: 1 }}>
            or continue with
          </Typography>
        </Divider>

        {/* Google Login */}
        <Button
          variant="outlined"
          fullWidth
          onClick={handleGoogleLogin}
          startIcon={<GoogleIcon />}
          sx={{
            py: 1.4,
            borderColor: '#E0E3EB',
            borderRadius: 2.5,
            color: '#1A1A2E',
            fontWeight: 500,
            '&:hover': {
              bgcolor: '#F8F9FC',
              borderColor: '#C5C9D6',
            },
          }}
        >
          Google
        </Button>

        {/* Switch mode */}
        <Typography
          sx={{ textAlign: 'center', mt: 3, fontSize: 14, color: '#6B7280' }}
        >
          {isSignup ? 'Already have an account? ' : "Don't have an account? "}
          <Link
            component="button"
            type="button"
            onClick={() => {
              setIsSignup(!isSignup);
              setError('');
            }}
            sx={{
              color: '#6C5CE7',
              fontWeight: 600,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            {isSignup ? 'Sign in' : 'Sign up'}
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
}

export default Login;
