import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  MicNone as MicIcon,
  ContentCopy as CopyIcon,
  Delete as DeleteIcon,
  KeyboardVoice as VoiceIcon,
  FiberManualRecord as RecordDot,
  LocalFireDepartment as FireIcon,
  TextFields as WordsIcon,
  GraphicEq as WaveIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';

function Home() {
  const { user } = useAuth();
  const { history, getStats, deleteHistoryItem, isRecording, toggleRecording, settings } = useSettings();
  const { showToast } = useToast();
  const stats = getStats();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formatShortcut = (shortcut) => {
    if (!shortcut) return '';
    const isMac = navigator.platform?.toLowerCase().includes('mac');
    return shortcut
      .replace('CommandOrControl', isMac ? '\u2318' : 'Ctrl')
      .replace('Command', isMac ? '\u2318' : 'Ctrl')
      .replace('Control', 'Ctrl')
      .replace('Shift', isMac ? '\u21E7' : 'Shift')
      .replace('Alt', isMac ? '\u2325' : 'Alt')
      .replace(/\+/g, isMac ? ' ' : ' + ');
  };

  const groupedHistory = history.reduce((groups, item) => {
    const date = new Date(item.timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let dateKey;
    if (date.toDateString() === today.toDateString()) {
      dateKey = 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      dateKey = 'Yesterday';
    } else {
      dateKey = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }

    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(item);
    return groups;
  }, {});

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    showToast('Copied to clipboard', 'success');
  };

  const handleDelete = (id) => {
    if (deleteHistoryItem) {
      deleteHistoryItem(id);
      showToast('Recording deleted', 'success');
    }
  };

  const statCards = [
    {
      value: stats.streak,
      label: 'Day Streak',
      icon: FireIcon,
      gradient: theme.palette.custom.gradientWarm,
      shadow: 'rgba(253,121,168,0.2)',
    },
    {
      value: stats.totalWords.toLocaleString(),
      label: 'Words Dictated',
      icon: WordsIcon,
      gradient: theme.palette.custom.gradient,
      shadow: 'rgba(108,92,231,0.2)',
    },
    {
      value: history.length,
      label: 'Recordings',
      icon: WaveIcon,
      gradient: theme.palette.custom.gradientSecondary,
      shadow: 'rgba(0,184,148,0.2)',
    },
  ];

  return (
    <Box sx={{ p: 4, maxWidth: 920, mx: 'auto' }}>
      {/* Greeting */}
      <Box sx={{ mb: 4 }}>
        <Typography
          sx={{
            fontSize: 13,
            color: theme.palette.text.secondary,
            mb: 0.5,
            fontWeight: 500,
            letterSpacing: '0.02em',
          }}
        >
          {getGreeting()}
        </Typography>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            color: theme.palette.text.primary,
            fontSize: 28,
          }}
        >
          {user?.name || 'User'}
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Paper
              key={card.label}
              elevation={0}
              sx={{
                flex: 1,
                p: 2.5,
                borderRadius: 3,
                border: `1px solid ${theme.palette.custom.cardBorder}`,
                bgcolor: theme.palette.custom.cardBg,
                transition: 'all 0.2s ease',
                '&:hover': {
                  boxShadow: theme.palette.custom.cardHover,
                  transform: 'translateY(-1px)',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 2,
                    background: card.gradient,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 4px 12px ${card.shadow}`,
                  }}
                >
                  <Icon sx={{ fontSize: 18, color: 'white' }} />
                </Box>
              </Box>
              <Typography sx={{ fontSize: 26, fontWeight: 700, color: theme.palette.text.primary, lineHeight: 1 }}>
                {card.value}
              </Typography>
              <Typography sx={{ fontSize: 12, color: theme.palette.text.secondary, fontWeight: 500, mt: 0.5 }}>
                {card.label}
              </Typography>
            </Paper>
          );
        })}
      </Box>

      {/* Record Action Bar */}
      <Paper
        elevation={0}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 2,
          px: 3,
          mb: 4,
          borderRadius: 3,
          border: `1px solid ${isRecording ? 'rgba(255,107,107,0.4)' : theme.palette.custom.cardBorder}`,
          bgcolor: isRecording
            ? (isDark ? 'rgba(255,107,107,0.06)' : 'rgba(255,107,107,0.04)')
            : theme.palette.custom.cardBg,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          ...(isRecording && {
            boxShadow: '0 0 0 1px rgba(255,107,107,0.1), 0 4px 20px rgba(255,107,107,0.1)',
          }),
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: isRecording ? 'rgba(255,107,107,0.12)' : theme.palette.custom.chipBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.3s ease',
            }}
          >
            {isRecording ? (
              <RecordDot
                sx={{
                  fontSize: 18,
                  color: '#FF6B6B',
                  animation: 'pulse-rec 1.2s ease-in-out infinite',
                  '@keyframes pulse-rec': {
                    '0%, 100%': { opacity: 1, transform: 'scale(1)' },
                    '50%': { opacity: 0.4, transform: 'scale(0.85)' },
                  },
                }}
              />
            ) : (
              <VoiceIcon sx={{ fontSize: 20, color: theme.palette.primary.main }} />
            )}
          </Box>
          <Box>
            <Typography sx={{ fontSize: 14, fontWeight: 600, color: theme.palette.text.primary }}>
              {isRecording ? 'Recording in progress...' : 'Ready to record'}
            </Typography>
            <Typography sx={{ fontSize: 12, color: theme.palette.text.secondary }}>
              {isRecording
                ? 'Click stop or press shortcut when done'
                : (
                  <>
                    Press{' '}
                    <Box
                      component="span"
                      sx={{
                        bgcolor: theme.palette.custom.chipBg,
                        px: 0.75,
                        py: 0.15,
                        borderRadius: 1,
                        fontFamily: 'monospace',
                        fontSize: 11,
                        fontWeight: 600,
                        border: `1px solid ${theme.palette.divider}`,
                      }}
                    >
                      {formatShortcut(settings?.shortcut)}
                    </Box>{' '}
                    or click Start
                  </>
                )
              }
            </Typography>
          </Box>
        </Box>
        <Button
          onClick={toggleRecording}
          variant="contained"
          disableElevation
          sx={{
            background: isRecording ? '#FF6B6B' : theme.palette.custom.gradient,
            color: '#fff',
            '&:hover': {
              background: isRecording ? '#EE5A5A' : 'linear-gradient(135deg, #5A4BD1 0%, #8B7CF0 100%)',
            },
            textTransform: 'none',
            fontWeight: 600,
            px: 3,
            py: 1,
            borderRadius: 2.5,
            fontSize: 13,
            minWidth: 110,
            boxShadow: isRecording
              ? '0 4px 14px rgba(255,107,107,0.35)'
              : '0 4px 14px rgba(108,92,231,0.3)',
            transition: 'all 0.2s ease',
          }}
        >
          {isRecording ? 'Stop' : 'Start now'}
        </Button>
      </Paper>

      {/* History Section */}
      {Object.keys(groupedHistory).length > 0 ? (
        <>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
            <Typography
              sx={{
                fontSize: 16,
                fontWeight: 600,
                color: theme.palette.text.primary,
              }}
            >
              Recent Activity
            </Typography>
            <Typography sx={{ fontSize: 12, color: theme.palette.text.secondary }}>
              {history.length} recording{history.length !== 1 ? 's' : ''}
            </Typography>
          </Box>
          {Object.entries(groupedHistory).map(([date, items]) => (
            <Box key={date} sx={{ mb: 3 }}>
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: theme.palette.text.secondary,
                  letterSpacing: '0.06em',
                  mb: 1.5,
                  textTransform: 'uppercase',
                }}
              >
                {date}
              </Typography>
              {items.map((item) => (
                <Paper
                  key={item.id}
                  elevation={0}
                  sx={{
                    display: 'flex',
                    gap: 2,
                    p: 2,
                    px: 2.5,
                    mb: 1,
                    border: `1px solid ${theme.palette.custom.cardBorder}`,
                    borderRadius: 2.5,
                    bgcolor: theme.palette.custom.cardBg,
                    transition: 'all 0.15s ease',
                    '&:hover': {
                      borderColor: theme.palette.primary.light,
                      boxShadow: theme.palette.custom.cardHover,
                    },
                    '&:hover .history-actions': {
                      opacity: 1,
                      transform: 'translateX(0)',
                    },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 12,
                      color: theme.palette.text.secondary,
                      minWidth: 70,
                      pt: 0.25,
                      fontWeight: 500,
                      fontFamily: 'monospace',
                    }}
                  >
                    {formatTime(item.timestamp)}
                  </Typography>
                  <Typography
                    sx={{
                      flex: 1,
                      fontSize: 14,
                      lineHeight: 1.6,
                      color: theme.palette.text.primary,
                    }}
                  >
                    {item.text}
                  </Typography>
                  <Box
                    className="history-actions"
                    sx={{
                      display: 'flex',
                      gap: 0.25,
                      opacity: 0,
                      transform: 'translateX(4px)',
                      transition: 'all 0.2s ease',
                      alignItems: 'flex-start',
                    }}
                  >
                    <Tooltip title="Copy" arrow>
                      <IconButton
                        size="small"
                        onClick={() => handleCopy(item.text)}
                        sx={{
                          '&:hover': { bgcolor: theme.palette.custom.chipBg },
                        }}
                      >
                        <CopyIcon sx={{ fontSize: 15, color: theme.palette.text.secondary }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete" arrow>
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(item.id)}
                        sx={{
                          '&:hover': { bgcolor: 'rgba(255,107,107,0.1)' },
                        }}
                      >
                        <DeleteIcon sx={{ fontSize: 15, color: '#FF6B6B' }} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Paper>
              ))}
            </Box>
          ))}
        </>
      ) : (
        /* Empty State */
        <Paper
          elevation={0}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            py: 8,
            px: 4,
            borderRadius: 4,
            border: `2px dashed ${theme.palette.custom.cardBorder}`,
            bgcolor: 'transparent',
          }}
        >
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: theme.palette.custom.gradient,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 3,
              boxShadow: '0 8px 24px rgba(108,92,231,0.25)',
            }}
          >
            <MicIcon sx={{ fontSize: 36, color: 'white' }} />
          </Box>
          <Typography sx={{ fontWeight: 700, mb: 0.5, fontSize: 18, color: theme.palette.text.primary }}>
            No recordings yet
          </Typography>
          <Typography sx={{ color: theme.palette.text.secondary, fontSize: 14, textAlign: 'center', maxWidth: 340, lineHeight: 1.6 }}>
            Press{' '}
            <Box
              component="span"
              sx={{
                bgcolor: theme.palette.custom.chipBg,
                px: 1,
                py: 0.25,
                borderRadius: 1,
                fontFamily: 'monospace',
                fontSize: 12,
                fontWeight: 600,
                border: `1px solid ${theme.palette.divider}`,
              }}
            >
              {formatShortcut(settings?.shortcut)}
            </Box>{' '}
            anywhere to start dictating, or click the Start button above.
          </Typography>
        </Paper>
      )}
    </Box>
  );
}

export default Home;
