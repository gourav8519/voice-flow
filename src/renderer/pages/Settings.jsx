import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Button,
  Switch,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Snackbar,
  Alert,
  Select,
  MenuItem,
  FormControl,
  Avatar,
} from '@mui/material';
import {
  Tune as TuneIcon,
  Person as PersonIcon,
  DarkMode as DarkModeIcon,
  Keyboard as KeyboardIcon,
  Mic as MicIcon,
  Language as LanguageIcon,
  ContentPaste as PasteIcon,
  Logout as LogoutIcon,
  DeleteForever as DeleteIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { useTheme as useAppTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

const SETTINGS_TABS = [
  { id: 'general', label: 'General', icon: TuneIcon },
  { id: 'account', label: 'Account', icon: PersonIcon },
];

const LANGUAGES = [
  { value: 'auto', label: 'Auto Detect' },
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hindi / Hinglish' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'ja', label: 'Japanese' },
  { value: 'zh', label: 'Chinese' },
];

function Settings() {
  const { user, logout } = useAuth();
  const { settings, updateSettings, clearHistory } = useSettings();
  const theme = useTheme();
  const { mode, toggleTheme } = useAppTheme();
  const [activeTab, setActiveTab] = useState('general');
  const [shortcutDialog, setShortcutDialog] = useState(false);
  const [languageDialog, setLanguageDialog] = useState(false);
  const [microphoneDialog, setMicrophoneDialog] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(settings.language || 'auto');
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const [newShortcut, setNewShortcut] = useState('');
  const [microphones, setMicrophones] = useState([]);
  const [selectedMic, setSelectedMic] = useState('default');

  useEffect(() => {
    loadMicrophones();
  }, []);

  useEffect(() => {
    setSelectedLanguage(settings.language || 'auto');
  }, [settings.language]);

  const loadMicrophones = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = devices.filter(device => device.kind === 'audioinput');
      setMicrophones(audioInputs);
    } catch (error) {
      console.error('Failed to load microphones:', error);
    }
  };

  const formatShortcut = (shortcut) => {
    if (!shortcut) return 'Not set';
    const isMac = navigator.platform?.toLowerCase().includes('mac');
    return shortcut
      .replace('CommandOrControl', isMac ? '\u2318' : 'Ctrl')
      .replace('Command', isMac ? '\u2318' : 'Ctrl')
      .replace('Control', 'Ctrl')
      .replace('Shift', isMac ? '\u21E7' : 'Shift')
      .replace('Alt', isMac ? '\u2325' : 'Alt')
      .replace(/\+/g, isMac ? ' ' : ' + ');
  };

  const getLanguageLabel = (value) => {
    return LANGUAGES.find((l) => l.value === value)?.label || 'Auto Detect';
  };

  const getMicrophoneLabel = () => {
    if (selectedMic === 'default') return 'Default microphone';
    const mic = microphones.find(m => m.deviceId === selectedMic);
    return mic?.label || 'Default microphone';
  };

  const handleShortcutKeyDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const keys = [];
    if (e.ctrlKey || e.metaKey) keys.push('CommandOrControl');
    if (e.shiftKey) keys.push('Shift');
    if (e.altKey) keys.push('Alt');

    let keyName = '';
    const key = e.key;
    const code = e.code;

    if (['Control', 'Shift', 'Alt', 'Meta'].includes(key)) return;

    if (code.startsWith('F') && /^F\d+$/.test(code)) {
      keyName = code;
    } else if (code.startsWith('Key')) {
      keyName = code.replace('Key', '');
    } else if (code.startsWith('Digit')) {
      keyName = code.replace('Digit', '');
    } else if (key === ' ') {
      keyName = 'Space';
    } else if (key.length === 1) {
      keyName = key.toUpperCase();
    } else {
      keyName = key;
    }

    if (keyName) keys.push(keyName);

    if (keys.length === 1 && keys[0].startsWith('F') && /^F\d+$/.test(keys[0])) {
      setNewShortcut(keys[0]);
    } else if (keys.length >= 2) {
      setNewShortcut(keys.join('+'));
    }
  };

  const handleSaveShortcut = async () => {
    if (newShortcut) {
      const result = await updateSettings({ ...settings, shortcut: newShortcut });
      if (result.success) {
        setToast({ open: true, message: 'Shortcut updated! Restart app for changes.', severity: 'success' });
      } else {
        setToast({ open: true, message: 'Failed to save shortcut', severity: 'error' });
      }
    }
    setShortcutDialog(false);
    setNewShortcut('');
  };

  const handleSaveLanguage = async () => {
    const result = await updateSettings({ ...settings, language: selectedLanguage });
    if (result.success) {
      setToast({ open: true, message: 'Language updated!', severity: 'success' });
    } else {
      setToast({ open: true, message: 'Failed to save language', severity: 'error' });
    }
    setLanguageDialog(false);
  };

  const handleSaveMicrophone = async () => {
    setToast({ open: true, message: 'Microphone updated!', severity: 'success' });
    setMicrophoneDialog(false);
  };

  const handleToggleAutoPaste = async () => {
    const newValue = !settings.autoPaste;
    const result = await updateSettings({ ...settings, autoPaste: newValue });
    if (result.success) {
      setToast({
        open: true,
        message: `Auto paste ${newValue ? 'enabled' : 'disabled'}`,
        severity: 'success',
      });
    }
  };

  const handleClearHistory = async () => {
    if (window.confirm('Are you sure you want to clear all transcription history?')) {
      await clearHistory();
      setToast({ open: true, message: 'History cleared!', severity: 'success' });
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  const SettingRow = ({ icon: Icon, iconGradient, title, subtitle, action, noBorder }) => (
    <Paper
      elevation={0}
      sx={{
        border: `1px solid ${theme.palette.custom.cardBorder}`,
        borderRadius: 3,
        mb: noBorder ? 0 : 1.5,
        bgcolor: theme.palette.custom.cardBg,
        transition: 'all 0.15s ease',
        '&:hover': {
          borderColor: theme.palette.primary.light,
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          p: 2.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              background: iconGradient || theme.palette.custom.gradient,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon sx={{ fontSize: 18, color: 'white' }} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 600, fontSize: 14, color: theme.palette.text.primary }}>
              {title}
            </Typography>
            <Typography sx={{ fontSize: 12, color: theme.palette.text.secondary, mt: 0.25 }}>
              {subtitle}
            </Typography>
          </Box>
        </Box>
        {action}
      </Box>
    </Paper>
  );

  const outlinedButtonSx = {
    borderColor: theme.palette.custom.cardBorder,
    color: theme.palette.text.primary,
    borderRadius: 2,
    fontWeight: 500,
    fontSize: 13,
    px: 2,
    '&:hover': {
      bgcolor: theme.palette.custom.sidebarHover,
      borderColor: theme.palette.primary.light,
    },
  };

  return (
    <Box sx={{ display: 'flex', height: '100%', p: 3 }}>
      <Paper
        elevation={0}
        sx={{
          display: 'flex',
          flex: 1,
          border: `1px solid ${theme.palette.custom.cardBorder}`,
          borderRadius: 3,
          overflow: 'hidden',
          bgcolor: theme.palette.background.paper,
        }}
      >
        {/* Settings Sidebar */}
        <Box
          sx={{
            width: 200,
            bgcolor: theme.palette.custom.sidebar,
            borderRight: `1px solid ${theme.palette.custom.sidebarBorder}`,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 600,
              color: theme.palette.text.secondary,
              letterSpacing: '0.06em',
              mb: 2,
              px: 1,
              textTransform: 'uppercase',
            }}
          >
            Settings
          </Typography>

          <List disablePadding>
            {SETTINGS_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <ListItem key={tab.id} disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    onClick={() => setActiveTab(tab.id)}
                    sx={{
                      borderRadius: 2.5,
                      py: 1,
                      bgcolor: isActive ? theme.palette.custom.activeItemBg : 'transparent',
                      borderLeft: isActive ? `3px solid ${theme.palette.primary.main}` : '3px solid transparent',
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        bgcolor: isActive ? theme.palette.custom.activeItemBg : theme.palette.custom.sidebarHover,
                      },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <Icon
                        sx={{
                          fontSize: 18,
                          color: isActive ? theme.palette.primary.main : theme.palette.text.secondary,
                        }}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={tab.label}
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

          <Typography
            sx={{
              mt: 'auto',
              fontSize: 11,
              color: theme.palette.text.secondary,
              px: 1,
            }}
          >
            Voice Flow v1.0.0
          </Typography>
        </Box>

        {/* Settings Content */}
        <Box sx={{ flex: 1, p: 4, overflow: 'auto' }}>
          {activeTab === 'general' && (
            <>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, color: theme.palette.text.primary }}>
                General
              </Typography>
              <Typography sx={{ fontSize: 13, color: theme.palette.text.secondary, mb: 3 }}>
                Customize your Voice Flow experience
              </Typography>

              <SettingRow
                icon={DarkModeIcon}
                iconGradient="linear-gradient(135deg, #2D3436 0%, #636E72 100%)"
                title="Dark Mode"
                subtitle="Switch between light and dark theme"
                action={
                  <Switch
                    checked={mode === 'dark'}
                    onChange={toggleTheme}
                  />
                }
              />

              <SettingRow
                icon={KeyboardIcon}
                iconGradient={theme.palette.custom.gradient}
                title="Keyboard Shortcut"
                subtitle={
                  <Box component="span">
                    Currently:{' '}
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
                      {formatShortcut(settings.shortcut)}
                    </Box>
                  </Box>
                }
                action={
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => { setNewShortcut(''); setShortcutDialog(true); }}
                    sx={outlinedButtonSx}
                  >
                    Change
                  </Button>
                }
              />

              <SettingRow
                icon={MicIcon}
                iconGradient={theme.palette.custom.gradientSecondary}
                title="Microphone"
                subtitle={getMicrophoneLabel()}
                action={
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => { loadMicrophones(); setMicrophoneDialog(true); }}
                    sx={outlinedButtonSx}
                  >
                    Change
                  </Button>
                }
              />

              <SettingRow
                icon={LanguageIcon}
                iconGradient={theme.palette.custom.gradientCool}
                title="Language"
                subtitle={getLanguageLabel(settings.language)}
                action={
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => { setSelectedLanguage(settings.language || 'auto'); setLanguageDialog(true); }}
                    sx={outlinedButtonSx}
                  >
                    Change
                  </Button>
                }
              />

              <SettingRow
                icon={PasteIcon}
                iconGradient={theme.palette.custom.gradientWarm}
                title="Auto Paste"
                subtitle="Paste transcribed text at cursor automatically"
                noBorder
                action={
                  <Switch
                    checked={settings.autoPaste ?? true}
                    onChange={handleToggleAutoPaste}
                  />
                }
              />
            </>
          )}

          {activeTab === 'account' && (
            <>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5, color: theme.palette.text.primary }}>
                Account
              </Typography>
              <Typography sx={{ fontSize: 13, color: theme.palette.text.secondary, mb: 3 }}>
                Manage your profile and data
              </Typography>

              {/* Profile Card */}
              <Paper
                elevation={0}
                sx={{
                  border: `1px solid ${theme.palette.custom.cardBorder}`,
                  borderRadius: 3,
                  mb: 1.5,
                  bgcolor: theme.palette.custom.cardBg,
                  p: 3,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2.5,
                }}
              >
                <Avatar
                  sx={{
                    width: 48,
                    height: 48,
                    fontSize: 20,
                    fontWeight: 700,
                    background: theme.palette.custom.gradient,
                    boxShadow: '0 4px 12px rgba(108,92,231,0.25)',
                  }}
                >
                  {(user?.name || user?.email || 'U')[0].toUpperCase()}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: 15, color: theme.palette.text.primary }}>
                    {user?.name || 'User'}
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: theme.palette.text.secondary }}>
                    {user?.email || 'Not logged in'}
                  </Typography>
                </Box>
                <Button variant="outlined" size="small" sx={outlinedButtonSx}>
                  Edit
                </Button>
              </Paper>

              <SettingRow
                icon={DeleteIcon}
                iconGradient="linear-gradient(135deg, #FF6B6B 0%, #FF8787 100%)"
                title="Clear History"
                subtitle="Delete all transcription history"
                action={
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleClearHistory}
                    sx={{
                      borderColor: 'rgba(255,107,107,0.3)',
                      color: '#FF6B6B',
                      borderRadius: 2,
                      fontWeight: 500,
                      fontSize: 13,
                      px: 2,
                      '&:hover': {
                        bgcolor: 'rgba(255,107,107,0.08)',
                        borderColor: 'rgba(255,107,107,0.5)',
                      },
                    }}
                  >
                    Clear
                  </Button>
                }
              />

              <SettingRow
                icon={LogoutIcon}
                iconGradient="linear-gradient(135deg, #636E72 0%, #B2BEC3 100%)"
                title="Logout"
                subtitle="Sign out of your account"
                noBorder
                action={
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleLogout}
                    sx={outlinedButtonSx}
                  >
                    Logout
                  </Button>
                }
              />
            </>
          )}
        </Box>
      </Paper>

      {/* Shortcut Dialog */}
      <Dialog
        open={shortcutDialog}
        onClose={() => { setShortcutDialog(false); setNewShortcut(''); }}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: 18 }}>Change Keyboard Shortcut</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2.5, color: theme.palette.text.secondary, fontSize: 13 }}>
            Press the key combination you want to use.
          </Typography>
          <TextField
            fullWidth
            placeholder="Press keys..."
            value={newShortcut ? formatShortcut(newShortcut) : ''}
            onKeyDown={handleShortcutKeyDown}
            autoFocus
            InputProps={{
              readOnly: true,
              sx: {
                fontFamily: 'monospace',
                textAlign: 'center',
                fontSize: 16,
                fontWeight: 600,
                borderRadius: 2.5,
              },
            }}
          />
          <Typography sx={{ mt: 1.5, color: theme.palette.text.secondary, fontSize: 12 }}>
            Current: {formatShortcut(settings.shortcut)}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => { setShortcutDialog(false); setNewShortcut(''); }} sx={{ color: theme.palette.text.secondary }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveShortcut}
            disabled={!newShortcut}
            disableElevation
            sx={{
              background: theme.palette.custom.gradient,
              color: '#fff',
              borderRadius: 2,
              '&:hover': { background: 'linear-gradient(135deg, #5A4BD1 0%, #8B7CF0 100%)' },
            }}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Microphone Dialog */}
      <Dialog
        open={microphoneDialog}
        onClose={() => setMicrophoneDialog(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: 18 }}>Select Microphone</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <Select
              value={selectedMic}
              onChange={(e) => setSelectedMic(e.target.value)}
              sx={{ borderRadius: 2.5 }}
            >
              <MenuItem value="default">Auto-detect (Default)</MenuItem>
              {microphones.map((mic) => (
                <MenuItem key={mic.deviceId} value={mic.deviceId}>
                  {mic.label || `Microphone ${mic.deviceId.slice(0, 8)}`}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {microphones.length === 0 && (
            <Typography sx={{ mt: 2, color: theme.palette.text.secondary, fontSize: 13 }}>
              No microphones detected. Please check your permissions.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setMicrophoneDialog(false)} sx={{ color: theme.palette.text.secondary }}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSaveMicrophone}
            disableElevation
            sx={{
              background: theme.palette.custom.gradient,
              color: '#fff',
              borderRadius: 2,
              '&:hover': { background: 'linear-gradient(135deg, #5A4BD1 0%, #8B7CF0 100%)' },
            }}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Language Dialog */}
      <Dialog
        open={languageDialog}
        onClose={() => setLanguageDialog(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: 18 }}>Select Language</DialogTitle>
        <DialogContent>
          <RadioGroup
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
          >
            {LANGUAGES.map((lang) => (
              <FormControlLabel
                key={lang.value}
                value={lang.value}
                control={
                  <Radio
                    sx={{
                      '&.Mui-checked': { color: theme.palette.primary.main },
                    }}
                  />
                }
                label={lang.label}
                sx={{
                  border: `1px solid ${selectedLanguage === lang.value ? theme.palette.primary.light : theme.palette.divider}`,
                  borderRadius: 2.5,
                  mb: 0.75,
                  mx: 0,
                  px: 1,
                  bgcolor: selectedLanguage === lang.value ? theme.palette.custom.activeItemBg : 'transparent',
                  transition: 'all 0.15s ease',
                  '&:hover': { bgcolor: theme.palette.custom.sidebarHover },
                }}
              />
            ))}
          </RadioGroup>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setLanguageDialog(false)} sx={{ color: theme.palette.text.secondary }}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSaveLanguage}
            disableElevation
            sx={{
              background: theme.palette.custom.gradient,
              color: '#fff',
              borderRadius: 2,
              '&:hover': { background: 'linear-gradient(135deg, #5A4BD1 0%, #8B7CF0 100%)' },
            }}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast */}
      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setToast({ ...toast, open: false })}
          severity={toast.severity}
          variant="filled"
          sx={{ borderRadius: 2.5 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default Settings;
