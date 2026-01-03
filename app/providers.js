// app/providers.js
"use client";

import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ThemeProvider as MuiThemeProvider, CssBaseline } from "@mui/material";
import { createAppTheme } from "@/lib/theme";
import Navbar from "@/components/Navbar";
import { useTheme } from "./context/ThemeContext";

export function Providers({ children }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <AppContent>{children}</AppContent>
      </ThemeProvider>
    </AuthProvider>
  );
}

function AppContent({ children }) {
  const { mode, language } = useTheme();
  const theme = createAppTheme(mode, language);

  return (
    <MuiThemeProvider theme={theme}>
      <CssBaseline />
      <Navbar />
      <main style={{ minHeight: 'calc(100vh - 64px)' }}>
        {children}
      </main>
    </MuiThemeProvider>
  );
}