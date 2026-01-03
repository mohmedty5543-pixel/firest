"use client";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { createAppTheme } from "@/lib/theme"; // نستدعي الكتالوج الذي صممناه فوق

export default function MuiRegistry({ children }) {
  return (
    <ThemeProvider theme={theme}>
      {/* CssBaseline تمسح أي تنسيقات قديمة للمتصفح وتطبق لون الخلفية المظلم */}
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}