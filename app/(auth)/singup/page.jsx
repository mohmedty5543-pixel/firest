"use client";
import Link from "next/link";
import { useState } from "react";
import {
  Container,
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
  Stack,
  Avatar,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  PersonAddOutlined,
  CloudUploadOutlined,
  BadgeOutlined,
  AccountCircleOutlined,
  LockOutlined,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import axiosClient from "@/lib/axios";
import { useRouter } from "next/navigation";
import { useTheme } from "@/app/context/ThemeContext"; // إضافة

export default function SignupPage() {
  const { t, language } = useTheme(); // إضافة
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    password_confirmation: "",
    name: "",
    image: null,
  });
  const [preview, setPreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [status, setStatus] = useState({ loading: false, error: "" });
  const router = useRouter();

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image: file });
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.password_confirmation) {
      setStatus({ ...status, error: language === 'ar' ? 'كلمات المرور غير متطابقة!' : 'Passwords do not match!' });
      return;
    }
    setStatus({ loading: true, error: "" });
    const data = new FormData();
    data.append("username", formData.username);
    data.append("password", formData.password);
    data.append("name", formData.name);
    if (formData.image) data.append("image", formData.image);

    try {
      const response = await axiosClient.post("/register", data);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      window.dispatchEvent(new Event("authChange"));
      router.push("/");
    } catch (err) {
      setStatus({
        loading: false,
        error: err.response?.data?.message || (language === 'ar' ? 'فشل التسجيل.' : 'Signup failed.'),
      });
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
        <Box
          sx={{
            mt: 5,
            mb: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Paper elevation={24} sx={paperStyles}>
            <Typography
              variant="h4"
              sx={{ mb: 1, fontWeight: 900, color: "white", textAlign: 'center' }}
            >
              {language === 'ar' ? 'إنشاء حساب' : 'Create Account'}
            </Typography>
            <Typography
              variant="body2"
              sx={{ mb: 4, color: "rgba(255,255,255,0.6)", textAlign: 'center' }}
            >
              {language === 'ar' ? 'انضم إلى مجتمعنا اليوم' : 'Join our community today'}
            </Typography>

            {status.error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                {status.error}
              </Alert>
            )}

            <form onSubmit={handleSignup}>
              <Stack spacing={2.5}>
                {/* Image Upload Area */}
                <Box sx={{ alignSelf: "center", position: "relative" }}>
                  <Avatar
                    src={preview}
                    sx={{ width: 80, height: 80, border: "2px solid #7c3aed" }}
                  />
                  <IconButton component="label" sx={uploadBtnStyles}>
                    <CloudUploadOutlined sx={{ fontSize: 16 }} />
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </IconButton>
                </Box>

                <TextField
                  fullWidth
                  label={language === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                  name="name"
                  onChange={handleInputChange}
                  sx={inputStyles}
                  InputProps={{
                    startAdornment: <BadgeOutlined sx={iconStyles} />,
                  }}
                />

                <TextField
                  fullWidth
                  label={language === 'ar' ? 'اسم المستخدم' : 'Username'}
                  name="username"
                  onChange={handleInputChange}
                  sx={inputStyles}
                  InputProps={{
                    startAdornment: <AccountCircleOutlined sx={iconStyles} />,
                  }}
                />

                {/* Password Field with Eye 1 */}
                <TextField
                  fullWidth
                  label={language === 'ar' ? 'كلمة المرور' : 'Password'}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  onChange={handleInputChange}
                  sx={inputStyles}
                  InputProps={{
                    startAdornment: <LockOutlined sx={iconStyles} />,
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          sx={{ color: "rgba(255,255,255,0.5)" }}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                {/* Confirm Password Field with Eye 2 */}
                <TextField
                  fullWidth
                  label={language === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}
                  name="password_confirmation"
                  type={showConfirmPassword ? "text" : "password"}
                  onChange={handleInputChange}
                  sx={inputStyles}
                  InputProps={{
                    startAdornment: <LockOutlined sx={iconStyles} />,
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          sx={{ color: "rgba(255,255,255,0.5)" }}
                        >
                          {showConfirmPassword ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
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
                  sx={buttonStyles}
                >
                  {status.loading ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    language === 'ar' ? 'تسجيل' : 'Sign Up'
                  )}
                </Button>
              </Stack>

              <Stack
                direction="row"
                justifyContent="center"
                spacing={1}
                sx={{ mt: 3 }}
              >
                <Typography
                  variant="body2"
                  sx={{ color: "rgba(255,255,255,0.6)" }}
                >
                  {language === 'ar' ? 'لديك حساب بالفعل؟' : 'Already have an account?'}
                </Typography>
                <Link href="/login" style={{ textDecoration: "none" }}>
                  <Typography
                    variant="body2"
                    sx={{ color: "#ec4899", fontWeight: "bold" }}
                  >
                    {language === 'ar' ? 'تسجيل الدخول' : 'Log In'}
                  </Typography>
                </Link>
              </Stack>
            </form>
          </Paper>
        </Box>
      </motion.div>
    </Container>
  );
}

// --- Styles ---
const paperStyles = {
  p: 4,
  borderRadius: 6,
  width: "100%",
  background: "rgba(30, 41, 59, 0.7)",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  textAlign: "center",
};

const inputStyles = {
  "& .MuiOutlinedInput-root": {
    color: "white",
    borderRadius: 3,
    bgcolor: "rgba(255,255,255,0.03)",
    "& fieldset": { borderColor: "rgba(255, 255, 255, 0.1)" },
    "&.Mui-focused fieldset": { borderColor: "#7c3aed" },
  },
  "& .MuiInputLabel-root": {
    color: "rgba(255, 255, 255, 0.5)",
    transform: "translate(45px, 16px) scale(1)",
    "&.MuiInputLabel-shrink": {
      transform: "translate(14px, -6px) scale(0.75)",
      color: "#7c3aed",
    },
  },
};

const iconStyles = {
  mr: 1,
  color: "rgba(255,255,255,0.3)",
  fontSize: "1.2rem",
};

const uploadBtnStyles = {
  position: "absolute",
  bottom: 0,
  right: -5,
  bgcolor: "#7c3aed",
  color: "white",
  "&:hover": { bgcolor: "#ec4899" },
  width: 28,
  height: 28,
};

const buttonStyles = {
  mt: 2,
  py: 1.8,
  fontWeight: "bold",
  borderRadius: 3,
  background: "linear-gradient(45deg, #7c3aed, #ec4899)",
  "&:hover": { transform: "scale(1.02)", transition: "0.2s" },
};