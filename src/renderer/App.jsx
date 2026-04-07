import React, { useState, useEffect } from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Home from './pages/Home';
import Settings from './pages/Settings';

function NotificationBridge() {
  const { showToast } = useToast();

  useEffect(() => {
    if (window.electronAPI?.onError) {
      window.electronAPI.onError((data) => {
        showToast(data.message || 'An error occurred', 'error');
      });
    }

    if (window.electronAPI?.onSuccess) {
      window.electronAPI.onSuccess((data) => {
        showToast(data.message || 'Success', 'success');
      });
    }

    return () => {
      window.electronAPI?.removeErrorListener?.();
      window.electronAPI?.removeSuccessListener?.();
    };
  }, [showToast]);

  return null;
}

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('home');

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          bgcolor: 'background.default',
          gap: 2,
        }}
      >
        <Box
          sx={{
            width: 48,
            height: 48,
            background: 'linear-gradient(135deg, #6C5CE7 0%, #A29BFE 100%)',
            borderRadius: 2.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(108,92,231,0.3)',
          }}
        >
          <Typography sx={{ color: 'white', fontWeight: 700, fontSize: 22 }}>
            V
          </Typography>
        </Box>
        <CircularProgress size={24} sx={{ color: '#6C5CE7' }} />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          overflow: 'auto',
          bgcolor: 'background.default',
        }}
      >
        {currentPage === 'home' && <Home />}
        {currentPage === 'settings' && <Settings />}
      </Box>
    </Box>
  );
}

function App() {
  return (
    <ToastProvider>
      <NotificationBridge />
      <AppContent />
    </ToastProvider>
  );
}

export default App;
