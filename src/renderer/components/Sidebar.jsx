import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Avatar,
} from '@mui/material';
import {
  Home as HomeIcon,
  Settings as SettingsIcon,
  FiberManualRecord as DotIcon,
} from '@mui/icons-material';
import { useTheme as useAppTheme } from '../context/ThemeContext';
import { useTheme } from '@mui/material/styles';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: HomeIcon },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

function Sidebar({ currentPage, onNavigate }) {
  const theme = useTheme();
  const { mode } = useAppTheme();
  const { user } = useAuth();
  const [sttConnected, setSttConnected] = useState(null);
  const failCountRef = useRef(0);

  useEffect(() => {
    async function checkHealth() {
      try {
        if (window.electronAPI?.checkSttHealth) {
          const healthy = await window.electronAPI.checkSttHealth();
          if (healthy) {
            failCountRef.current = 0;
            setSttConnected(true);
          } else {
            failCountRef.current++;
            if (failCountRef.current >= 2) {
              setSttConnected(false);
            }
          }
        }
      } catch {
        failCountRef.current++;
        if (failCountRef.current >= 2) {
          setSttConnected(false);
        }
      }
    }

    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Box
      sx={{
        width: 240,
        bgcolor: theme.palette.custom.sidebar,
        borderRight: `1px solid ${theme.palette.custom.sidebarBorder}`,
        display: 'flex',
        flexDirection: 'column',
        WebkitAppRegion: 'drag',
      }}
    >
      {/* Header with Logo */}
      <Box sx={{ p: 2.5, pt: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 32,
            height: 32,
            background: theme.palette.custom.gradient,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(108,92,231,0.3)',
          }}
        >
          <Typography sx={{ color: 'white', fontWeight: 700, fontSize: 15, lineHeight: 1 }}>
            V
          </Typography>
        </Box>
        <Typography sx={{ fontWeight: 700, fontSize: 16, color: theme.palette.text.primary, letterSpacing: '-0.01em' }}>
          Voice Flow
        </Typography>
      </Box>

      {/* Navigation */}
      <List sx={{ px: 1.5, mt: 0.5, WebkitAppRegion: 'no-drag' }}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <ListItem key={item.id} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => onNavigate(item.id)}
                sx={{
                  borderRadius: 2.5,
                  py: 1,
                  bgcolor: isActive ? theme.palette.custom.activeItemBg : 'transparent',
                  borderLeft: isActive ? `3px solid ${theme.palette.custom.activeItemBorder}` : '3px solid transparent',
                  transition: 'all 0.15s ease',
                  '&:hover': {
                    bgcolor: isActive ? theme.palette.custom.activeItemBg : theme.palette.custom.sidebarHover,
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <Icon
                    sx={{
                      fontSize: 20,
                      color: isActive ? theme.palette.primary.main : theme.palette.text.secondary,
                      transition: 'color 0.15s ease',
                    }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: 14,
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? theme.palette.text.primary : theme.palette.text.secondary,
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Bottom Section */}
      <Box sx={{ mt: 'auto', WebkitAppRegion: 'no-drag' }}>
        {/* STT Status */}
        <Box
          sx={{
            mx: 2,
            mb: 1.5,
            p: 1.5,
            borderRadius: 2.5,
            bgcolor: sttConnected
              ? theme.palette.custom.successBg
              : sttConnected === false
                ? theme.palette.custom.errorBg
                : 'transparent',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            transition: 'all 0.3s ease',
          }}
        >
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: sttConnected === null
                ? theme.palette.text.secondary
                : sttConnected
                  ? '#00B894'
                  : '#FF6B6B',
              boxShadow: sttConnected
                ? '0 0 8px rgba(0,184,148,0.4)'
                : sttConnected === false
                  ? '0 0 8px rgba(255,107,107,0.4)'
                  : 'none',
              transition: 'all 0.3s ease',
            }}
          />
          <Typography
            sx={{
              fontSize: 12,
              color: theme.palette.text.secondary,
              fontWeight: 500,
            }}
          >
            {sttConnected === null
              ? 'Connecting...'
              : sttConnected
                ? 'STT Connected'
                : 'STT Offline'}
          </Typography>
        </Box>

        {/* User Profile */}
        {user && (
          <Box
            sx={{
              mx: 1.5,
              mb: 2,
              p: 1.5,
              borderRadius: 2.5,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              '&:hover': {
                bgcolor: theme.palette.custom.sidebarHover,
              },
            }}
            onClick={() => onNavigate('settings')}
          >
            <Avatar
              sx={{
                width: 32,
                height: 32,
                fontSize: 14,
                fontWeight: 600,
                background: theme.palette.custom.gradientSecondary,
              }}
            >
              {(user.name || user.email || 'U')[0].toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: theme.palette.text.primary,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user.name || 'User'}
              </Typography>
              <Typography
                sx={{
                  fontSize: 11,
                  color: theme.palette.text.secondary,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user.email}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default Sidebar;
