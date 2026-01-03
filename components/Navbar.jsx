"use client";

import React, { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Tooltip,
  Chip,
  MenuList,
  CircularProgress,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { useTheme } from "@/app/context/ThemeContext";
import {
  Translate,
  Logout,
  Login,
  Person,
  PersonAdd,
  Home,
  Add,
  Brightness4,
  Brightness7,
} from "@mui/icons-material";

function Navbar() {
  const router = useRouter();
  const { user, logout, isAuthenticated, isLoading: authLoading } = useAuth();
  const { mode, language, toggleTheme, toggleLanguage, t } = useTheme();

  const [userAnchor, setUserAnchor] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const handleUserOpen = (event) => {
    setUserAnchor(event.currentTarget);
  };

  const handleUserClose = () => {
    setUserAnchor(null);
  };

  const handleLogout = async () => {
    try {
      await logout();
      handleUserClose();
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleProfile = () => {
    if (!user) return;
    const userId = typeof user.id === "object" ? user.id.id : user.id;
    router.push(`/profile/${userId}`);
    handleUserClose();
  };

  const handleCreatePost = () => {
    if (isAuthenticated) {
      router.push("/create-post");
    } else {
      router.push("/login");
    }
  };

  // تحديث تلقائي لبيانات المستخدم عند تسجيل الدخول
  useEffect(() => {
    const handleAuthChange = () => {
      // إعادة تحميل بيانات المستخدم
      window.location.reload();
    };

    // استمع لتغييرات المصادقة
    window.addEventListener('authChange', handleAuthChange);

    return () => {
      window.removeEventListener('authChange', handleAuthChange);
    };
  }, []);

  // محاكاة تحديث تلقائي عند تغيير حالة المستخدم
  useEffect(() => {
    if (isAuthenticated && user) {
      // إضافة مؤشر تحديث بسيط
      setRefreshing(true);
      const timer = setTimeout(() => {
        setRefreshing(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, user]);

  const isRTL = language === "ar";

  return (
    <AppBar
      position="sticky"
      color="transparent"
      elevation={0}
      sx={{
        backdropFilter: "blur(10px)",
        backgroundColor:
          mode === "dark"
            ? "rgba(15, 23, 42, 0.9)"
            : "rgba(255, 255, 255, 0.9)",
        borderBottom: `1px solid ${
          mode === "dark" ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
        }`,
      }}
    >
      <Toolbar
        sx={{
          justifyContent: "space-between",
          px: { xs: 2, md: 3 },
          gap: 2,
        }}
      >
        {/* الشعار */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Typography
            variant="h6"
            sx={{
              cursor: "pointer",
              fontWeight: 800,
              background: "linear-gradient(45deg, #7c3aed, #a78bfa)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              display: { xs: "none", md: "block" },
              fontSize: { xs: "1.1rem", md: "1.25rem" },
            }}
            onClick={() => router.push("/")}
          >
            {t("my_social_app")}
          </Typography>

          {/* الشعار المصغر للجوال */}
          <Typography
            variant="h6"
            sx={{
              cursor: "pointer",
              fontWeight: 800,
              background: "linear-gradient(45deg, #7c3aed, #a78bfa)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              display: { xs: "block", md: "none" },
            }}
            onClick={() => router.push("/")}
          >
            MSA
          </Typography>

          {/* زر الصفحة الرئيسية */}
          <Tooltip title={t("home")}>
            <IconButton
              onClick={() => router.push("/")}
              sx={{
                color: "inherit",
                "&:hover": {
                  backgroundColor:
                    mode === "dark"
                      ? "rgba(124, 58, 237, 0.1)"
                      : "rgba(124, 58, 237, 0.05)",
                },
                display: { xs: "flex", md: "none" },
              }}
            >
              <Home />
            </IconButton>
          </Tooltip>
        </Box>

        {/* أزرار التحكم */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: { xs: 0.5, sm: 1 },
            flexShrink: 0,
          }}
        >
          {/* زر إنشاء منشور */}
          <Tooltip title={t("create_post")}>
            <IconButton
              onClick={handleCreatePost}
              sx={{
                color: "inherit",
                "&:hover": {
                  backgroundColor:
                    mode === "dark"
                      ? "rgba(124, 58, 237, 0.1)"
                      : "rgba(124, 58, 237, 0.05)",
                },
              }}
            >
              <Add />
            </IconButton>
          </Tooltip>

          {/* زر تغيير اللغة */}
          <Tooltip title={language === "en" ? t("arabic") : t("english")}>
            <IconButton
              onClick={toggleLanguage}
              sx={{
                color: "inherit",
                "&:hover": {
                  backgroundColor:
                    mode === "dark"
                      ? "rgba(124, 58, 237, 0.1)"
                      : "rgba(124, 58, 237, 0.05)",
                },
              }}
            >
              <Translate />
            </IconButton>
          </Tooltip>

          {/* زر تغيير المظهر */}
          <Tooltip title={mode === "dark" ? t("light_mode") : t("dark_mode")}>
            <IconButton
              onClick={toggleTheme}
              sx={{
                color: "inherit",
                "&:hover": {
                  backgroundColor:
                    mode === "dark"
                      ? "rgba(124, 58, 237, 0.1)"
                      : "rgba(124, 58, 237, 0.05)",
                },
              }}
            >
              {mode === "dark" ? <Brightness7 /> : <Brightness4 />}
            </IconButton>
          </Tooltip>

          {/* مؤشر اللغة */}
          <Chip
            label={language === "en" ? "EN" : "AR"}
            size="small"
            sx={{
              fontWeight: "bold",
              bgcolor:
                mode === "dark"
                  ? "rgba(124, 58, 237, 0.2)"
                  : "rgba(124, 58, 237, 0.1)",
              color: "#7c3aed",
              display: { xs: "none", sm: "flex" },
              fontSize: "0.75rem",
              height: 24,
            }}
          />

          {/* فاصل */}
          <Divider
            orientation="vertical"
            flexItem
            sx={{
              mx: 1,
              height: 24,
              display: { xs: "none", sm: "flex" },
            }}
          />

          {/* تحميل حالة المصادقة */}
          {authLoading ? (
            <CircularProgress size={24} sx={{ color: "#7c3aed" }} />
          ) : isAuthenticated ? (
            <>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                {refreshing ? (
                  <CircularProgress size={36} sx={{ color: "#7c3aed" }} />
                ) : (
                  <Tooltip title={t("profile")}>
                    <IconButton
                      onClick={handleUserOpen}
                      sx={{
                        color: "inherit",
                        p: 0.5,
                        "&:hover": {
                          backgroundColor:
                            mode === "dark"
                              ? "rgba(124, 58, 237, 0.1)"
                              : "rgba(124, 58, 237, 0.05)",
                        },
                      }}
                    >
                      <Avatar
                        src={user?.profile_image || ""}
                        alt={user?.username}
                        sx={{
                          width: 36,
                          height: 36,
                          border: `2px solid ${
                            mode === "dark" ? "#7c3aed" : "#a78bfa"
                          }`,
                        }}
                      >
                        {user?.username?.charAt(0).toUpperCase() || "U"}
                      </Avatar>
                    </IconButton>
                  </Tooltip>
                )}

                {/* اسم المستخدم للشاشات المتوسطة والكبيرة */}
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 500,
                    color:
                      mode === "dark"
                        ? "rgba(255,255,255,0.9)"
                        : "rgba(0,0,0,0.9)",
                    cursor: "pointer",
                    display: { xs: "none", md: "block" },
                    "&:hover": { color: "#7c3aed" },
                  }}
                  onClick={handleUserOpen}
                >
                  {refreshing ? t("loading") : (user?.username || t("profile"))}
                </Typography>
              </Box>

              <Menu
                anchorEl={userAnchor}
                open={Boolean(userAnchor)}
                onClose={handleUserClose}
                anchorOrigin={{
                  vertical: "bottom",
                  horizontal: isRTL ? "left" : "right",
                }}
                transformOrigin={{
                  vertical: "top",
                  horizontal: isRTL ? "left" : "right",
                }}
                sx={{ mt: 1 }}
              >
                <MenuList sx={{ p: 0, minWidth: 200 }}>
                  <MenuItem onClick={handleProfile}>
                    <ListItemIcon>
                      <Person fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{t("profile")}</ListItemText>
                  </MenuItem>

                  <Divider />

                  <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
                    <ListItemIcon>
                      <Logout fontSize="small" color="error" />
                    </ListItemIcon>
                    <ListItemText>{t("logout")}</ListItemText>
                  </MenuItem>
                </MenuList>
              </Menu>
            </>
          ) : (
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                onClick={() => router.push("/login")}
                startIcon={<Login />}
                sx={{
                  color: "inherit",
                  "&:hover": {
                    backgroundColor:
                      mode === "dark"
                        ? "rgba(124, 58, 237, 0.1)"
                        : "rgba(124, 58, 237, 0.05)",
                  },
                  display: { xs: "none", sm: "flex" },
                }}
              >
                {t("login")}
              </Button>
              <Button
                variant="contained"
                onClick={() => router.push("/register")}
                startIcon={<PersonAdd />}
                sx={{
                  bgcolor: "#7c3aed",
                  "&:hover": { bgcolor: "#6d28d9" },
                  px: { xs: 1.5, sm: 2 },
                }}
              >
                <Box
                  component="span"
                  sx={{ display: { xs: "none", sm: "inline" } }}
                >
                  {t("create_account")}
                </Box>
                <Box
                  component="span"
                  sx={{ display: { xs: "inline", sm: "none" } }}
                >
                  {t("register")}
                </Box>
              </Button>
            </Box>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default React.memo(Navbar);
