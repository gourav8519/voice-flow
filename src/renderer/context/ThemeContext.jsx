import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { ThemeProvider as MuiThemeProvider, createTheme, CssBaseline } from '@mui/material';

const ThemeContext = createContext(null);

function buildTheme(mode) {
  const isLight = mode === 'light';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: '#6C5CE7',
        light: '#A29BFE',
        dark: '#5A4BD1',
      },
      secondary: {
        main: '#00B894',
        light: '#55EFC4',
        dark: '#00A381',
      },
      error: {
        main: '#FF6B6B',
        light: '#FF8787',
        dark: '#EE5A5A',
      },
      warning: {
        main: '#FDCB6E',
      },
      success: {
        main: '#00B894',
      },
      background: {
        default: isLight ? '#F8F9FC' : '#0F0F14',
        paper: isLight ? '#FFFFFF' : '#1A1A24',
      },
      divider: isLight ? '#E8EAF0' : '#2A2A3C',
      text: {
        primary: isLight ? '#1A1A2E' : '#E8E8F0',
        secondary: isLight ? '#6B7280' : '#8B8BA0',
      },
      custom: {
        sidebar: isLight ? '#FFFFFF' : '#14141E',
        sidebarHover: isLight ? '#F3F4F8' : '#1E1E2E',
        sidebarBorder: isLight ? '#F0F1F5' : '#1E1E2E',
        border: isLight ? '#E8EAF0' : '#2A2A3C',
        cardBg: isLight ? '#FFFFFF' : '#1A1A24',
        cardHover: isLight ? '0 4px 16px rgba(108,92,231,0.08)' : '0 4px 16px rgba(0,0,0,0.3)',
        cardBorder: isLight ? '#E8EAF0' : '#2A2A3C',
        activeItemBg: isLight ? '#F0EDFF' : '#252540',
        activeItemBorder: isLight ? '#6C5CE7' : '#6C5CE7',
        banner: isLight ? '#F0EDFF' : '#1E1B3A',
        bannerText: isLight ? '#6C5CE7' : '#A29BFE',
        chipBg: isLight ? '#F3F4F8' : '#252540',
        buttonBg: isLight ? '#6C5CE7' : '#6C5CE7',
        buttonHover: isLight ? '#5A4BD1' : '#7C6CF7',
        buttonText: '#FFFFFF',
        gradient: 'linear-gradient(135deg, #6C5CE7 0%, #A29BFE 100%)',
        gradientSecondary: 'linear-gradient(135deg, #00B894 0%, #55EFC4 100%)',
        gradientWarm: 'linear-gradient(135deg, #FD79A8 0%, #FDCB6E 100%)',
        gradientCool: 'linear-gradient(135deg, #74B9FF 0%, #A29BFE 100%)',
        inputBg: isLight ? '#F8F9FC' : '#14141E',
        inputBorder: isLight ? '#E0E3EB' : '#2A2A3C',
        inputFocusBorder: '#6C5CE7',
        successBg: isLight ? '#E8F8F0' : '#0A2E1F',
        errorBg: isLight ? '#FFF0F0' : '#2E0A0A',
        overlayBg: isLight ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.6)',
      },
    },
    typography: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
      h4: {
        fontWeight: 700,
        letterSpacing: '-0.02em',
      },
      h5: {
        fontWeight: 600,
        letterSpacing: '-0.01em',
      },
      h6: {
        fontWeight: 600,
      },
      body1: {
        lineHeight: 1.6,
      },
      body2: {
        lineHeight: 1.5,
      },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            scrollbarWidth: 'thin',
            scrollbarColor: isLight ? '#D1D5DB #F8F9FC' : '#3A3A4C #0F0F14',
          },
          '::-webkit-scrollbar': {
            width: '6px',
          },
          '::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '::-webkit-scrollbar-thumb': {
            background: isLight ? '#D1D5DB' : '#3A3A4C',
            borderRadius: '3px',
          },
          '::-webkit-scrollbar-thumb:hover': {
            background: isLight ? '#9CA3AF' : '#4A4A5C',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 10,
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 16,
            backgroundImage: 'none',
          },
        },
      },
      MuiSwitch: {
        styleOverrides: {
          root: {
            width: 44,
            height: 24,
            padding: 0,
          },
          switchBase: {
            padding: 2,
            '&.Mui-checked': {
              transform: 'translateX(20px)',
              color: '#fff',
              '& + .MuiSwitch-track': {
                backgroundColor: '#6C5CE7',
                opacity: 1,
              },
            },
          },
          thumb: {
            width: 20,
            height: 20,
            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
          },
          track: {
            borderRadius: 12,
            backgroundColor: isLight ? '#D1D5DB' : '#3A3A4C',
            opacity: 1,
          },
        },
      },
    },
  });
}

export function ThemeProviderWrapper({ children }) {
  const [mode, setMode] = useState('light');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function loadTheme() {
      try {
        if (window.electronAPI?.getTheme) {
          const savedMode = await window.electronAPI.getTheme();
          if (savedMode === 'dark' || savedMode === 'light') {
            setMode(savedMode);
          }
        }
      } catch (error) {
        console.error('Failed to load theme:', error);
      } finally {
        setLoaded(true);
      }
    }
    loadTheme();
  }, []);

  const toggleTheme = async () => {
    const newMode = mode === 'light' ? 'dark' : 'light';
    setMode(newMode);
    try {
      if (window.electronAPI?.setTheme) {
        await window.electronAPI.setTheme(newMode);
      }
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  };

  const theme = useMemo(() => buildTheme(mode), [mode]);

  const value = { mode, toggleTheme };

  if (!loaded) return null;

  return (
    <ThemeContext.Provider value={value}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProviderWrapper');
  }
  return context;
}
