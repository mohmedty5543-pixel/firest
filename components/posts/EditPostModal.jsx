"use client";
import { useState, useEffect } from "react";
import { useTheme } from "@/app/context/ThemeContext";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  Box,
  IconButton,
  CircularProgress,
  Typography,
  Alert,
  Snackbar,
  Divider,
} from "@mui/material";
import { Close as CloseIcon, CloudUpload, Delete } from "@mui/icons-material";
import axiosClient from "@/lib/axios";

export default function EditPostModal({
  open,
  handleClose,
  post,
  refreshPosts,
  onPostUpdated,
}) {
  const { t, language } = useTheme();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  // تعبئة الحقول عند فتح النافذة
  useEffect(() => {
    if (post && open) {
      setTitle(post.title || "");
      setBody(post.body || "");
      setImage(null);
      setImagePreview(post.image || "");
      setError("");
      setSuccessMessage("");
    }
  }, [post, open]);

  const handleUpdate = async () => {
    if (!title.trim() || !body.trim()) {
      setError(
        language === "ar"
          ? "العنوان والمحتوى مطلوبان"
          : "Title and content are required"
      );
      return;
    }

    if (!post?.id) {
      setError(language === "ar" ? "معرف المنشور غير صالح" : "Invalid post ID");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("body", body.trim());

      if (image) {
        formData.append("image", image);
      }

      // حل خاص لسيرفر ترميز
      formData.append("_method", "put");

      const response = await axiosClient.post(`/posts/${post.id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const updatedPostData = response.data.data || response.data;

      setSuccessMessage(t("post_updated_successfully"));
      setSnackbarOpen(true);

      // تحديث مباشر للواجهة
      if (onPostUpdated && typeof onPostUpdated === "function") {
        onPostUpdated(updatedPostData);
      }

      // تحديث القائمة كنسخة احتياطية
      if (refreshPosts && typeof refreshPosts === "function") {
        setTimeout(() => {
          refreshPosts();
        }, 500);
      }

      // إغلاق النافذة بعد نجاح التحديث
      setTimeout(() => {
        handleCloseModal();
      }, 1500);
    } catch (err) {
      console.error("Update error:", err);
      setError(
        err.response?.data?.message ||
          (language === "ar"
            ? "حدث خطأ أثناء التحديث"
            : "An error occurred during update")
      );
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // التحقق من نوع الملف
      if (!file.type.startsWith("image/")) {
        setError(
          language === "ar"
            ? "الرجاء اختيار ملف صورة"
            : "Please select an image file"
        );
        return;
      }

      // التحقق من حجم الملف (5MB كحد أقصى)
      if (file.size > 5 * 1024 * 1024) {
        setError(
          language === "ar"
            ? "حجم الصورة يجب أن يكون أقل من 5MB"
            : "Image size must be less than 5MB"
        );
        return;
      }

      setImage(file);
      setError("");
      const previewUrl = URL.createObjectURL(file);

      // تحرير URL السابق إذا كان موجوداً
      if (imagePreview && imagePreview !== post?.image) {
        URL.revokeObjectURL(imagePreview);
      }

      setImagePreview(previewUrl);
    }
  };

  const handleRemoveImage = () => {
    if (imagePreview && imagePreview !== post?.image) {
      URL.revokeObjectURL(imagePreview);
    }
    setImage(null);
    setImagePreview(post?.image || "");
  };

  const handleRemoveCurrentImage = () => {
    setImage(null);
    setImagePreview("");
  };

  const handleCloseModal = () => {
    if (imagePreview && imagePreview !== post?.image) {
      URL.revokeObjectURL(imagePreview);
    }
    setTitle("");
    setBody("");
    setImage(null);
    setImagePreview("");
    setError("");
    setSuccessMessage("");
    handleClose();
  };

  const isRTL = language === "ar";

  return (
    <>
      <Dialog
        open={open}
        onClose={handleCloseModal}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            bgcolor: "#1e293b",
            color: "white",
            borderRadius: 4,
            overflow: "hidden",
          },
        }}
      >
        <DialogTitle
          sx={{
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            mb: 1,
            py: 2,
            px: 3,
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="h6" fontWeight="bold">
              {t("edit_post")}
            </Typography>
            <IconButton
              onClick={handleCloseModal}
              sx={{ color: "white" }}
              disabled={loading}
              size="small"
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ px: 3, pt: 2 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 3,
              mt: 1,
              pb: 2,
            }}
          >
            {/* رسائل التنبيه */}
            {error && (
              <Alert
                severity="error"
                sx={{
                  mb: 1,
                  "& .MuiAlert-icon": { color: "#ef4444" },
                }}
                onClose={() => setError("")}
              >
                {error}
              </Alert>
            )}

            {successMessage && (
              <Alert
                severity="success"
                sx={{ mb: 1 }}
                onClose={() => setSuccessMessage("")}
              >
                {successMessage}
              </Alert>
            )}

            {/* حقل العنوان */}
            <TextField
              fullWidth
              label={t("title") + " *"}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
              sx={inputStyles}
              required
            />

            {/* حقل المحتوى */}
            <TextField
              fullWidth
              label={t("content") + " *"}
              multiline
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={loading}
              sx={inputStyles}
              required
            />

            <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />

            {/* عرض الصورة */}
            <Box>
              <Typography
                variant="body2"
                color="rgba(255,255,255,0.7)"
                sx={{ mb: 2, fontWeight: 500 }}
              >
                {t("post_image")}:
              </Typography>

              {imagePreview ? (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 1,
                    mb: 2,
                  }}
                >
                  <Box sx={{ position: "relative", width: "100%" }}>
                    <img
                      src={imagePreview}
                      alt={
                        language === "ar" ? "معاينة الصورة" : "Image preview"
                      }
                      style={{
                        width: "100%",
                        maxHeight: "250px",
                        borderRadius: "8px",
                        objectFit: "cover",
                        border: "2px solid rgba(124, 58, 237, 0.3)",
                      }}
                    />
                    <IconButton
                      onClick={
                        image === null
                          ? handleRemoveCurrentImage
                          : handleRemoveImage
                      }
                      sx={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        bgcolor: "rgba(0,0,0,0.7)",
                        color: "#ef4444",
                        "&:hover": { bgcolor: "rgba(0,0,0,0.9)" },
                      }}
                      size="small"
                      disabled={loading}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                  {image && (
                    <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                      {image.name} ({(image.size / 1024).toFixed(1)} KB)
                    </Typography>
                  )}
                </Box>
              ) : post?.image ? (
                <Box sx={{ mb: 2 }}>
                  <Typography
                    variant="body2"
                    color="rgba(255,255,255,0.5)"
                    sx={{ mb: 1 }}
                  >
                    {t("current_image")}:
                  </Typography>
                  <Box sx={{ position: "relative" }}>
                    <img
                      src={post.image}
                      alt={
                        language === "ar" ? "الصورة الحالية" : "Current image"
                      }
                      style={{
                        maxWidth: "100%",
                        maxHeight: "200px",
                        borderRadius: "8px",
                        objectFit: "cover",
                      }}
                    />
                    <IconButton
                      onClick={handleRemoveCurrentImage}
                      sx={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        bgcolor: "rgba(0,0,0,0.7)",
                        color: "#ef4444",
                        "&:hover": { bgcolor: "rgba(0,0,0,0.9)" },
                      }}
                      size="small"
                      disabled={loading}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              ) : (
                <Typography
                  variant="body2"
                  color="rgba(255,255,255,0.5)"
                  sx={{ mb: 2, fontStyle: "italic" }}
                >
                  {t("no_image_currently")}
                </Typography>
              )}
            </Box>

            {/* زر رفع/تغيير الصورة */}
            <Button
              variant="outlined"
              component="label"
              startIcon={<CloudUpload />}
              disabled={loading}
              sx={{
                color: "#7c3aed",
                borderColor: "rgba(124, 58, 237, 0.5)",
                py: 1.5,
                borderRadius: 2,
                "&:hover": {
                  borderColor: "#7c3aed",
                  bgcolor: "rgba(124, 58, 237, 0.05)",
                },
                "&.Mui-disabled": {
                  borderColor: "rgba(124, 58, 237, 0.2)",
                  color: "rgba(124, 58, 237, 0.4)",
                },
              }}
            >
              {image ? t("change_image") : t("add_change_image")}
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleImageChange}
                disabled={loading}
              />
            </Button>

            <Typography
              variant="caption"
              sx={{ color: "rgba(255,255,255,0.4)", textAlign: "center" }}
            >
              {language === "ar"
                ? "JPEG, PNG, GIF مسموح (5MB كحد أقصى)"
                : "JPEG, PNG, GIF allowed (max 5MB)"}
            </Typography>
          </Box>
        </DialogContent>

        <Box
          sx={{
            p: 3,
            pt: 2,
            borderTop: "1px solid rgba(255,255,255,0.1)",
            display: "flex",
            justifyContent: "flex-end",
            gap: 2,
          }}
        >
          <Button
            onClick={handleCloseModal}
            sx={{
              color: "rgba(255,255,255,0.6)",
              "&:hover": {
                color: "white",
                bgcolor: "rgba(255,255,255,0.05)",
              },
              px: 3,
            }}
            disabled={loading}
          >
            {t("cancel")}
          </Button>
          <Button
            onClick={handleUpdate}
            variant="contained"
            disabled={loading || !title.trim() || !body.trim()}
            sx={{
              bgcolor: "#7c3aed",
              py: 1,
              px: 4,
              fontWeight: "bold",
              fontSize: "1rem",
              borderRadius: 2,
              "&:hover": { bgcolor: "#6d28d9" },
              "&.Mui-disabled": {
                bgcolor: "rgba(124, 58, 237, 0.3)",
                color: "rgba(255,255,255,0.5)",
              },
            }}
          >
            {loading ? (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1,
                }}
              >
                <CircularProgress size={22} color="inherit" />
                <span>{t("updating")}</span>
              </Box>
            ) : (
              t("save_changes")
            )}
          </Button>
        </Box>
      </Dialog>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: isRTL ? "left" : "right",
        }}
        sx={{
          "& .MuiAlert-root": {
            borderRadius: 2,
          },
        }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={error ? "error" : "success"}
          sx={{
            width: "100%",
            bgcolor: error
              ? "rgba(239, 68, 68, 0.1)"
              : "rgba(34, 197, 94, 0.1)",
            color: error ? "#ef4444" : "#22c55e",
            border: `1px solid ${error ? "#ef4444" : "#22c55e"}`,
          }}
        >
          {error || successMessage}
        </Alert>
      </Snackbar>
    </>
  );
}

const inputStyles = {
  "& .MuiOutlinedInput-root": {
    color: "white",
    "& fieldset": {
      borderColor: "rgba(255,255,255,0.1)",
      borderRadius: 2,
    },
    "&:hover fieldset": {
      borderColor: "rgba(255,255,255,0.3)",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#7c3aed",
      boxShadow: "0 0 0 2px rgba(124, 58, 237, 0.2)",
    },
    "&.Mui-disabled": {
      "& fieldset": {
        borderColor: "rgba(255,255,255,0.05)",
      },
    },
  },
  "& .MuiInputLabel-root": {
    color: "rgba(255,255,255,0.5)",
    "&.Mui-focused": {
      color: "#7c3aed",
    },
    "&.Mui-disabled": {
      color: "rgba(255,255,255,0.3)",
    },
  },
  "& .MuiFormHelperText-root": {
    color: "rgba(255,255,255,0.4)",
  },
};
