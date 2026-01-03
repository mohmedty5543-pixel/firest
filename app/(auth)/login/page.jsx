"use client";
import Link from "next/link";
import { useState } from "react";
import { 
  Container, Box, Typography, TextField, Button, 
  Paper, Alert, InputAdornment, IconButton, CircularProgress, Stack
} from "@mui/material";
import { Visibility, VisibilityOff, LoginOutlined, PersonOutline } from "@mui/icons-material";
import { motion } from "framer-motion"; 
import axiosClient from "@/lib/axios";
import { useRouter } from "next/navigation";
import { useTheme } from "@/app/context/ThemeContext"; // إضافة

export default function LoginPage() {
  const { t, language } = useTheme(); // إضافة
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState({ loading: false, error: "" });
  const router = useRouter();

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.password) {
      setStatus({ ...status, error: language === 'ar' ? 'يرجى ملء جميع الحقول' : 'Please fill in all fields' });
      return;
    }

    setStatus({ loading: true, error: "" });

    try {
      const response = await axiosClient.post("/login", formData);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      window.dispatchEvent(new Event("authChange"));
      router.push("/");
    } catch (err) {
      const msg = err.response?.data?.message || (language === 'ar' ? 'فشل الاتصال. حاول مرة أخرى.' : 'Connection failed. Try again.');
      setStatus({ loading: false, error: msg });
    }
  };

  const isRTL = language === 'ar';

  return (
    <Container maxWidth="xs" dir={isRTL ? 'rtl' : 'ltr'}>
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ mt: 10, mb: 4, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Paper 
            elevation={24} 
            sx={{ 
              p: 5, 
              borderRadius: 6, 
              width: '100%', 
              background: "rgba(30, 41, 59, 0.7)", 
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              textAlign: 'center'
            }}
          >
            <Typography variant="h4" sx={{ mb: 1, fontWeight: 900, color: "white", letterSpacing: -1, textAlign: 'center' }}>
              {language === 'ar' ? 'مرحباً بعودتك' : 'Welcome Back'}
            </Typography>
            <Typography variant="body2" sx={{ mb: 4, color: "rgba(255,255,255,0.6)", textAlign: 'center' }}>
              {language === 'ar' ? 'أدخل بياناتك للوصول إلى حسابك' : 'Enter your details to access your account'}
            </Typography>

            {status.error && (
              <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
                <Alert severity="error" sx={{ mb: 3, borderRadius: 2, bgcolor: "rgba(211, 47, 47, 0.2)", color: "#ffcdd2" }}>
                  {status.error}
                </Alert>
              </motion.div>
            )}

            <form onSubmit={handleLogin}>
              <TextField
                fullWidth
                label={language === 'ar' ? 'اسم المستخدم' : 'Username'}
                name="username"
                variant="outlined"
                value={formData.username}
                onChange={handleInputChange}
                sx={inputStyles}
              />
              
              <TextField
                fullWidth
                label={language === 'ar' ? 'كلمة المرور' : 'Password'}
                name="password"
                type={showPassword ? "text" : "password"}
                variant="outlined"
                value={formData.password}
                onChange={handleInputChange}
                InputLabelProps={{ shrink: true }}
                sx={{ 
                  ...inputStyles, 
                  mt: 3,
                  "& .MuiInputBase-root": { paddingRight: "8px" }
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end" sx={{ marginRight: 1 }}>
                      <IconButton 
                        onClick={() => setShowPassword(!showPassword)} 
                        edge="end" 
                        sx={{ color: "rgba(255,255,255,0.7)" }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                fullWidth
                type="submit"
                variant="contained"
                disabled={status.loading}
                startIcon={!status.loading && <LoginOutlined />}
                sx={buttonStyles}
              >
                {status.loading ? <CircularProgress size={24} color="inherit" /> : (language === 'ar' ? 'تسجيل الدخول' : 'Sign In')}
              </Button>

              <Stack direction="row" justifyContent="center" spacing={1} sx={{ mt: 3 }}>
                <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.6)" }}>
                  {language === 'ar' ? 'ليس لديك حساب؟' : "Don't have an account?"}
                </Typography>
                <Link href="/singup" style={{ textDecoration: 'none' }}>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      color: "#ec4899", 
                      fontWeight: "bold", 
                      cursor: "pointer",
                      "&:hover": { textDecoration: "underline" } 
                    }}
                  >
                    {language === 'ar' ? 'إنشاء حساب' : 'Sign Up'}
                  </Typography>
                </Link>
              </Stack>

              <Button 
                fullWidth 
                startIcon={<PersonOutline />}
                onClick={() => router.push("/")} 
                sx={{ 
                  mt: 2, 
                  color: "rgba(255,255,255,0.5)", 
                  textTransform: "none",
                  fontSize: "0.9rem",
                  "&:hover": { color: "white", bgcolor: "rgba(255,255,255,0.05)" }
                }}
              >
                {language === 'ar' ? 'المتابعة كضيف' : 'Continue as Guest'}
              </Button>
            </form>
          </Paper>
        </Box>
      </motion.div>
    </Container>
  );
}

const inputStyles = {
  "& .MuiOutlinedInput-root": {
    color: "white",
    borderRadius: 3,
    bgcolor: "rgba(255,255,255,0.03)",
    "& fieldset": { borderColor: "rgba(255,255,255,0.1)" },
    "&:hover fieldset": { borderColor: "rgba(255,255,255,0.3)" },
    "&.Mui-focused fieldset": { borderColor: "#7c3aed" },
  },
  "& .MuiInputLabel-root": { color: "rgba(255,255,255,0.5)" },
};

const buttonStyles = {
  mt: 5, 
  py: 1.8, 
  fontWeight: "bold", 
  borderRadius: 3, 
  fontSize: "1rem",
  textTransform: "none",
  background: "linear-gradient(45deg, #7c3aed 30%, #ec4899 90%)",
  boxShadow: "0 8px 20px rgba(124, 58, 237, 0.3)",
  "&:hover": {
    background: "linear-gradient(45deg, #6d28d9 30%, #db2777 90%)",
    transform: "scale(1.02)",
    transition: "all 0.2s"
  }
};