// app/theme/theme.js
"use client";
import { createTheme } from "@mui/material/styles";

export const createAppTheme = (mode, language) => {
  const isRTL = language === 'ar';
  
  return createTheme({
    direction: isRTL ? 'rtl' : 'ltr',
    palette: {
      mode: mode,
      primary: {
        main: "#7c3aed",
      },
      background: {
        default: mode === 'dark' ? "#020617" : "#f8fafc",
        paper: mode === 'dark' ? "#0f172a" : "#ffffff",
      },
    },
    typography: {
      fontFamily: isRTL ? 
        "'Cairo', 'Noto Sans Arabic', sans-serif" : 
        "'Inter', 'Roboto', sans-serif",
    },
  });
};

export default createAppTheme;