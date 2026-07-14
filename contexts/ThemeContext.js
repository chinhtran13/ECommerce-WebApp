import React, { createContext, useContext } from 'react';

const ThemeContext = createContext(null);

const giaoDienMacDinh = {
  mode: 'light',
  colors: {
    background: '#f6f7fb',
    surface: '#ffffff',
    surfaceAlt: '#eef1f6',
    text: '#1f2937',
    textMuted: '#6b7280',
    border: '#dbe1ea',
    primary: '#d62839',
    primaryText: '#ffffff',
    accent: '#d62839',
    accentSoft: '#fdebed',
    success: '#1f9d55',
    danger: '#d62839',
    shadow: '#111827',
  },
};

export const ThemeProvider = ({ children }) => (
  <ThemeContext.Provider
    value={{
      ...giaoDienMacDinh,
      theme: giaoDienMacDinh,
      isDark: false,
      toggleTheme: () => {},
      setMode: () => {},
      ready: true,
    }}
  >
    {children}
  </ThemeContext.Provider>
);

export const useTheme = () => {
  const nguCanhGiaoDien = useContext(ThemeContext);

  if (!nguCanhGiaoDien) {
    throw new Error('useTheme must be used within ThemeProvider');
  }

  return nguCanhGiaoDien;
};

export default ThemeContext;
