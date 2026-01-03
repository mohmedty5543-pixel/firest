"use client";
import { useTheme } from "@/app/context/ThemeContext";

import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Button, 
  Typography, 
  CircularProgress,
  Box,
  Alert,
  Divider,
} from "@mui/material";
import { Warning, Close } from "@mui/icons-material";

export default function DeletePostDialog({ open, onClose, onConfirm, loading }) {
  const { t, language } = useTheme();

  const handleConfirm = () => {
    if (onConfirm && typeof onConfirm === 'function') {
      onConfirm();
    }
  };

  const handleClose = () => {
    if (!loading && onClose && typeof onClose === 'function') {
      onClose();
    }
  };

  const isRTL = language === 'ar';

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: { 
          bgcolor: "#1e293b", 
          color: "white", 
          borderRadius: 4,
          overflow: "hidden",
          border: "1px solid rgba(239, 68, 68, 0.2)",
        }
      }}
    >
      {/* رأس النافذة */}
      <Box sx={{ 
        bgcolor: "rgba(239, 68, 68, 0.1)", 
        p: 3,
        borderBottom: "1px solid rgba(239, 68, 68, 0.2)",
      }}>
        <Box sx={{ 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "space-between",
          mb: 1,
        }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Warning sx={{ 
              color: "#ef4444", 
              fontSize: 28,
              "& .MuiSvgIcon-root": { fill: "#ef4444" }
            }} />
            <DialogTitle sx={{ 
              fontWeight: "bold", 
              color: "#ef4444",
              p: 0,
              fontSize: "1.25rem",
            }}>
              {t('delete_post')}
            </DialogTitle>
          </Box>
          <Button 
            onClick={handleClose}
            disabled={loading}
            sx={{ 
              color: "rgba(255,255,255,0.5)",
              minWidth: "auto",
              p: 0.5,
              "&:hover": { 
                color: "white",
                bgcolor: "rgba(255,255,255,0.05)",
              },
              "&.Mui-disabled": {
                color: "rgba(255,255,255,0.2)",
              }
            }}
          >
            <Close />
          </Button>
        </Box>
        
        <Typography variant="body2" sx={{ 
          color: "rgba(255,255,255,0.6)", 
          mt: 1,
          fontSize: "0.9rem",
        }}>
          {language === 'ar' ? 'عملية حاسمة تتطلب تأكيداً' : 'Critical action requires confirmation'}
        </Typography>
      </Box>

      {/* محتوى النافذة */}
      <DialogContent sx={{ p: 3, pt: 2 }}>
        <Alert 
          severity="warning" 
          icon={false}
          sx={{ 
            mb: 3,
            bgcolor: "rgba(234, 179, 8, 0.1)",
            border: "1px solid rgba(234, 179, 8, 0.3)",
            color: "#eab308",
            borderRadius: 2,
            "& .MuiAlert-message": { p: 0 },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
            <Warning sx={{ 
              color: "#eab308", 
              fontSize: 20,
              mt: 0.25,
            }} />
            <Box>
              <Typography variant="subtitle2" sx={{ 
                fontWeight: "bold", 
                color: "#eab308",
                mb: 0.5,
              }}>
                {language === 'ar' ? '⚠️ تحذير مهم' : '⚠️ Important Warning'}
              </Typography>
              <Typography variant="body2" sx={{ 
                color: "rgba(234, 179, 8, 0.9)",
                lineHeight: 1.6,
              }}>
                {t('delete_confirmation')}
              </Typography>
            </Box>
          </Box>
        </Alert>

        <Box sx={{ 
          bgcolor: "rgba(239, 68, 68, 0.05)", 
          p: 2.5, 
          borderRadius: 2,
          border: "1px dashed rgba(239, 68, 68, 0.3)",
        }}>
          <Typography variant="body2" sx={{ 
            color: "rgba(255,255,255,0.8)", 
            textAlign: "center",
            fontWeight: 500,
          }}>
            {language === 'ar' 
              ? 'هذا الإجراء سيقوم بـ:' 
              : 'This action will:'
            }
          </Typography>
          
          <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box sx={{ 
                width: 20, 
                height: 20, 
                borderRadius: "50%", 
                bgcolor: "rgba(239, 68, 68, 0.2)",
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center",
              }}>
                <Typography variant="caption" sx={{ color: "#ef4444", fontWeight: "bold" }}>
                  1
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.7)" }}>
                {language === 'ar' ? 'حذف المنشور نهائياً' : 'Permanently delete the post'}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box sx={{ 
                width: 20, 
                height: 20, 
                borderRadius: "50%", 
                bgcolor: "rgba(239, 68, 68, 0.2)",
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center",
              }}>
                <Typography variant="caption" sx={{ color: "#ef4444", fontWeight: "bold" }}>
                  2
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.7)" }}>
                {language === 'ar' ? 'حذف جميع التعليقات المرتبطة' : 'Delete all associated comments'}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box sx={{ 
                width: 20, 
                height: 20, 
                borderRadius: "50%", 
                bgcolor: "rgba(239, 68, 68, 0.2)",
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center",
              }}>
                <Typography variant="caption" sx={{ color: "#ef4444", fontWeight: "bold" }}>
                  3
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.7)" }}>
                {language === 'ar' ? 'لا يمكن التراجع عن هذا الإجراء' : 'Cannot be undone'}
              </Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.1)" }} />

      {/* أزرار الإجراءات */}
      <DialogActions sx={{ 
        justifyContent: "space-between", 
        p: 3, 
        pt: 2,
        gap: 2,
        flexDirection: { xs: "column", sm: "row" },
      }}>
        <Button 
          onClick={handleClose} 
          disabled={loading}
          variant="outlined"
          sx={{ 
            color: "rgba(255,255,255,0.8)", 
            borderColor: "rgba(255,255,255,0.2)",
            px: 4,
            py: 1,
            borderRadius: 2,
            fontWeight: 500,
            "&:hover": { 
              color: "white",
              borderColor: "rgba(255,255,255,0.4)",
              bgcolor: "rgba(255,255,255,0.05)",
            },
            "&.Mui-disabled": {
              color: "rgba(255,255,255,0.3)",
              borderColor: "rgba(255,255,255,0.1)",
            },
            flex: 1,
          }}
        >
          {t('cancel')}
        </Button>
        
        <Button 
          onClick={handleConfirm} 
          disabled={loading}
          variant="contained"
          startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
          sx={{ 
            borderRadius: 2, 
            px: 4,
            py: 1,
            bgcolor: "#ef4444",
            fontWeight: "bold",
            textTransform: "none",
            fontSize: "1rem",
            "&:hover": { 
              bgcolor: "#dc2626",
              transform: "translateY(-1px)",
              boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)",
            },
            "&:active": { 
              transform: "translateY(0)",
            },
            "&.Mui-disabled": {
              bgcolor: "rgba(239, 68, 68, 0.3)",
              color: "rgba(255,255,255,0.5)",
            },
            transition: "all 0.2s ease",
            flex: 1,
          }}
        >
          {loading ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <span>{language === 'ar' ? 'جاري الحذف...' : 'Deleting...'}</span>
            </Box>
          ) : (
            t('confirm_delete')
          )}
        </Button>
      </DialogActions>

      {/* تذييل النافذة */}
      <Box sx={{ 
        p: 2, 
        borderTop: "1px solid rgba(255,255,255,0.05)",
        textAlign: "center",
      }}>
        <Typography variant="caption" sx={{ 
          color: "rgba(255,255,255,0.4)",
          fontSize: "0.75rem",
        }}>
          {language === 'ar' 
            ? 'لن تتمكن من استعادة البيانات بعد الحذف' 
            : 'Data cannot be recovered after deletion'
          }
        </Typography>
      </Box>
    </Dialog>
  );
}