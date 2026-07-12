import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(() => {
    const savedMode = localStorage.getItem('themeMode');
    return savedMode || 'light';
  });

  useEffect(() => {
    localStorage.setItem('themeMode', mode);
  }, [mode]);

  const toggleTheme = () => {
    setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: '#2563EB', // Lighter blue
            light: '#60A5FA',
            dark: '#1D4ED8',
            contrastText: '#FFFFFF',
          },
          secondary: {
            main: '#F59E0B', // Amber Gold
            light: '#FBBF24',
            dark: '#D97706',
            contrastText: '#0F172A',
          },
          background: {
            default: mode === 'light' ? '#F8FAFC' : '#0F172A',
            paper: mode === 'light' ? '#FFFFFF' : '#1E293B',
          },
          text: {
            primary: mode === 'light' ? '#0F172A' : '#F8FAFC',
            secondary: mode === 'light' ? '#64748B' : '#94A3B8',
          },
          divider: mode === 'light' ? '#E2E8F0' : '#334155',
          error: {
            main: '#EF4444',
            light: '#F87171',
            dark: '#DC2626',
          },
          warning: {
            main: '#F59E0B',
            light: '#FBBF24',
            dark: '#D97706',
          },
          success: {
            main: '#10B981',
            light: '#34D399',
            dark: '#059669',
          },
          info: {
            main: '#3B82F6',
            light: '#60A5FA',
            dark: '#2563EB',
          },
        },
        typography: {
          fontFamily: '"Inter", "Helvetica", "Arial", sans-serif',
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
            letterSpacing: '-0.01em',
          },
          subtitle1: {
            fontWeight: 500,
          },
          body1: {
            fontSize: '0.875rem',
            lineHeight: 1.5,
          },
          body2: {
            fontSize: '0.8125rem',
            lineHeight: 1.4,
          },
          button: {
            fontWeight: 600,
            textTransform: 'none',
          },
        },
        shape: {
          borderRadius: 4, // Sharp Level 1 corner radius (0.25rem = 4px) as per design specification
        },
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: 4,
                padding: '8px 16px',
                boxShadow: 'none',
                '&:hover': {
                  boxShadow: 'none',
                },
              },
              containedPrimary: {
                backgroundColor: '#2563EB',
                '&:hover': {
                  backgroundColor: '#1D4ED8',
                },
              },
            },
          },
          MuiCard: {
            styleOverrides: {
              root: {
                borderRadius: 8, // 8px for main containers
                border: mode === 'light' ? '1px solid #E2E8F0' : '1px solid #334155',
                boxShadow: 'none',
                backgroundImage: 'none',
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: {
                boxShadow: 'none',
                backgroundImage: 'none',
              },
            },
          },
          MuiDialogContent: {
            styleOverrides: {
              root: {
                paddingTop: '20px !important',
              },
            },
          },
          MuiInputLabel: {
            styleOverrides: {
              root: {
                lineHeight: '1.4',
              },
            },
          },
          MuiTextField: {
            styleOverrides: {
              root: {
                '& .MuiOutlinedInput-root': {
                  borderRadius: 4,
                  '& fieldset': {
                    borderColor: mode === 'light' ? '#CBD5E1' : '#475569',
                  },
                  '&:hover fieldset': {
                    borderColor: '#94A3B8',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#2563EB',
                    borderWidth: '1.5px',
                  },
                },
              },
            },
          },
          MuiTableCell: {
            styleOverrides: {
              root: {
                padding: '10px 16px',
                fontSize: '0.8125rem',
                borderColor: mode === 'light' ? '#E2E8F0' : '#334155',
              },
              head: {
                fontWeight: 700,
                color: mode === 'light' ? '#64748B' : '#94A3B8',
                backgroundColor: mode === 'light' ? '#F8FAFC' : '#1E293B',
                textTransform: 'uppercase',
                fontSize: '0.75rem',
                letterSpacing: '0.05em',
              },
            },
          },
          MuiTableRow: {
            styleOverrides: {
              root: {
                '&:hover': {
                  backgroundColor: mode === 'light' ? '#F1F5F9' : '#334155',
                },
              },
            },
          },
        },
      }),
    [mode]
  );

  const value = {
    mode,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
