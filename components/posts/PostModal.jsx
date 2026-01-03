"use client";
import { useState } from "react";
import { useTheme } from "@/app/context/ThemeContext";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  IconButton,
  Alert,
  CircularProgress,
} from "@mui/material";
import { CloudUpload, Close } from "@mui/icons-material";
import axiosClient from "@/lib/axios";

export default function PostModal({ open, handleClose, refreshPosts }) {
  const { t, language } = useTheme();

  const [postData, setPostData] = useState({
    title: "",
    body: "",
    image: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imagePreview, setImagePreview] = useState("");

  const handleCreatePost = async () => {
    // التحقق من البيانات
    if (!postData.title.trim() || !postData.body.trim()) {
      setError(
        language === "ar"
          ? "العنوان والمحتوى مطلوبان"
          : "Title and content are required"
      );
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    const formData = new FormData();
    formData.append("title", postData.title.trim());
    formData.append("body", postData.body.trim());
    if (postData.image) formData.append("image", postData.image);

    try {
      const response = await axiosClient.post("/posts", formData);

      // نجاح
      setSuccess(t("post_created_successfully"));

      // إعادة تعيين الحقول
      setPostData({ title: "", body: "", image: null });
      setImagePreview("");

      // إغلاق النافذة بعد ثانية
      setTimeout(() => {
        refreshPosts();
        handleClose();
        setSuccess("");
      }, 1500);
    } catch (err) {
      console.error("Error creating post", err);
      setError(
        err.response?.data?.message ||
          (language === "ar"
            ? "حدث خطأ أثناء إنشاء المنشور"
            : "Error creating post")
      );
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

      setPostData({ ...postData, image: file });
      setError("");

      // إنشاء معاينة للصورة
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleRemoveImage = () => {
    setPostData({ ...postData, image: null });
    setImagePreview("");
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
  };

  const handleCloseModal = () => {
    setPostData({ title: "", body: "", image: null });
    setError("");
    setSuccess("");
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview("");
    }
    handleClose();
  };

  const isRTL = language === "ar";

  return (
    <Dialog
      open={open}
      onClose={handleCloseModal}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          bgcolor: "#1e293b",
          borderRadius: 4,
        },
      }}
    >
      <DialogTitle
        sx={{
          color: "white",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          pb: 2,
        }}
      >
        <Typography variant="h6" fontWeight="bold">
          {t("create_new_post")}
        </Typography>
        <IconButton
          onClick={handleCloseModal}
          sx={{ color: "white" }}
          disabled={loading}
        >
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ py: 3 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {/* رسائل التنبيه */}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {success}
            </Alert>
          )}

          {/* حقل العنوان */}
          <TextField
            fullWidth
            label={t("title")}
            variant="outlined"
            value={postData.title}
            onChange={(e) => {
              setPostData({ ...postData, title: e.target.value });
              setError("");
            }}
            disabled={loading}
            required
            sx={inputStyles}
          />

          {/* حقل المحتوى */}
          <TextField
            fullWidth
            label={t("whats_on_your_mind")}
            multiline
            rows={4}
            value={postData.body}
            onChange={(e) => {
              setPostData({ ...postData, body: e.target.value });
              setError("");
            }}
            disabled={loading}
            required
            sx={inputStyles}
          />

          {/* معاينة الصورة */}
          {imagePreview && (
            <Box sx={{ textAlign: "center", mb: 2 }}>
              <Typography
                variant="body2"
                sx={{ color: "rgba(255,255,255,0.7)", mb: 1 }}
              >
                {t("image_preview")}
              </Typography>
              <Box sx={{ position: "relative", display: "inline-block" }}>
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "200px",
                    borderRadius: "8px",
                    objectFit: "cover",
                  }}
                />
                <IconButton
                  onClick={handleRemoveImage}
                  sx={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    bgcolor: "rgba(0,0,0,0.5)",
                    color: "white",
                    "&:hover": { bgcolor: "rgba(0,0,0,0.7)" },
                  }}
                  size="small"
                >
                  <Close fontSize="small" />
                </IconButton>
              </Box>
              <Typography
                variant="caption"
                sx={{ color: "rgba(255,255,255,0.5)", display: "block", mt: 1 }}
              >
                {postData.image?.name}
              </Typography>
            </Box>
          )}

          {/* زر رفع الصورة */}
          <Button
            variant="outlined"
            component="label"
            fullWidth
            startIcon={<CloudUpload />}
            sx={{
              mt: 1,
              color: "#7c3aed",
              borderColor: "rgba(124, 58, 237, 0.5)",
              py: 1.5,
              "&:hover": {
                borderColor: "#7c3aed",
                bgcolor: "rgba(124, 58, 237, 0.05)",
              },
            }}
            disabled={loading}
          >
            {postData.image ? t("change_image") : t("upload_image")}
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

      <DialogActions
        sx={{
          bgcolor: "#1e293b",
          p: 3,
          borderTop: "1px solid rgba(255,255,255,0.1)",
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
          }}
          disabled={loading}
        >
          {t("cancel")}
        </Button>
        <Button
          onClick={handleCreatePost}
          variant="contained"
          disabled={loading || !postData.title.trim() || !postData.body.trim()}
          sx={{
            bgcolor: "#7c3aed",
            "&:hover": { bgcolor: "#6d28d9" },
            "&.Mui-disabled": {
              bgcolor: "rgba(124, 58, 237, 0.3)",
              color: "rgba(255,255,255,0.5)",
            },
            px: 4,
            py: 1,
            fontWeight: "bold",
          }}
        >
          {loading ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CircularProgress size={20} color="inherit" />
              <span>{t("posting")}</span>
            </Box>
          ) : (
            t("post_now")
          )}
        </Button>
      </DialogActions>
    </Dialog>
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
  },
  "& .MuiInputLabel-root": {
    color: "rgba(255,255,255,0.5)",
    "&.Mui-focused": {
      color: "#7c3aed",
    },
  },
  "& .MuiFormHelperText-root": {
    color: "rgba(255,255,255,0.4)",
  },
};
