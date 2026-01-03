"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTheme } from "@/app/context/ThemeContext";

import {
  Container,
  Box,
  Typography,
  Avatar,
  Divider,
  CircularProgress,
  Paper,
  TextField,
  IconButton,
  Stack,
  Button,
  Tooltip,
  Skeleton,
  Alert,
  Chip,
  Fade,
  Card,
  CardContent,
} from "@mui/material";
import {
  Send as SendIcon,
  ArrowBack,
  Person,
  ThumbUp,
  ThumbUpOutlined,
  Share,
  Bookmark,
  BookmarkBorder,
  MoreVert,
  Verified,
} from "@mui/icons-material";
import Link from "next/link";
import axiosClient from "@/lib/axios";
import { useAuth } from "@/app/context/AuthContext";
import PostCard from "@/components/posts/PostCard";

export default function PostDetailsPage() {
  const { t, language, formatDate } = useTheme();
  const params = useParams();
  const router = useRouter();

  // الحصول على الـ ID من params
  const postId = params.id || params.postId;

  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentBody, setCommentBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  // دالة جلب بيانات المنشور
  const fetchPostDetails = useCallback(async () => {
    if (!postId) {
      setError(t("invalid_post_id"));
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await axiosClient.get(`/posts/${postId}`);

      if (response.data && response.data.data) {
        const postData = response.data.data;
        setPost(postData);

        // تحميل حالة الإعجاب من localStorage
        if (user) {
          const likedPosts = JSON.parse(
            localStorage.getItem("likedPosts") || "{}"
          );
          setLiked(likedPosts[postData.id] === true);

          const bookmarks = JSON.parse(
            localStorage.getItem("bookmarks") || "{}"
          );
          setBookmarked(bookmarks[postData.id] === true);
        }
      } else {
        setError(t("no_post_data"));
      }
    } catch (error) {
      console.error("❌ Error fetching post details:", error);

      // عرض رسالة الخطأ المناسبة
      if (error.response) {
        switch (error.response.status) {
          case 404:
            setError(t("post_not_found"));
            break;
          case 403:
            setError(t("no_permission"));
            break;
          case 401:
            setError(t("login_to_view"));
            break;
          default:
            setError(t("loading_error"));
        }
      } else if (error.request) {
        setError(t("connection_error"));
      } else {
        setError(t("unexpected_error"));
      }
    } finally {
      setLoading(false);
    }
  }, [postId, user, t]);

  useEffect(() => {
    fetchPostDetails();
  }, [fetchPostDetails]);

  // دالة إضافة تعليق
  const handleAddComment = async () => {
    if (!commentBody.trim() || !postId || !post) return;

    setSubmitting(true);
    try {
      const response = await axiosClient.post(`/posts/${postId}/comments`, {
        body: commentBody,
      });

      // تحديث واجهة التعليقات فوراً
      const newComment = response.data.data;
      setPost((prev) => ({
        ...prev,
        comments: [newComment, ...(prev.comments || [])],
        comments_count: (prev.comments_count || 0) + 1,
      }));

      setCommentBody("");
    } catch (error) {
      console.error("❌ Failed to send comment:", error);

      if (error.response?.status === 401) {
        alert(t("login_to_comment"));
        router.push("/login");
      } else {
        alert(error.response?.data?.message || t("comment_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  // دالة الإعجاب
  const handleLike = async () => {
    if (!user || !post) {
      alert(t("login_to_like"));
      router.push("/login");
      return;
    }

    try {
      const newLikedState = !liked;
      setLiked(newLikedState);

      // تحديث عدد الإعجابات محلياً
      if (newLikedState) {
        setPost((prev) => ({
          ...prev,
          likes_count: (prev.likes_count || 0) + 1,
        }));
      } else {
        setPost((prev) => ({
          ...prev,
          likes_count: Math.max(0, (prev.likes_count || 0) - 1),
        }));
      }

      // حفظ في localStorage
      const likedPosts = JSON.parse(localStorage.getItem("likedPosts") || "{}");
      likedPosts[post.id] = newLikedState;
      localStorage.setItem("likedPosts", JSON.stringify(likedPosts));
    } catch (error) {
      console.error("Error in handleLike:", error);
      setLiked(!liked);
    }
  };

  // دالة الإضافة للمفضلة
  const handleBookmark = () => {
    if (!user || !post) {
      alert(
        language === "ar"
          ? "يجب تسجيل الدخول لحفظ المنشور"
          : "You must log in to save posts"
      );
      return;
    }

    const newBookmarkState = !bookmarked;
    setBookmarked(newBookmarkState);

    const bookmarks = JSON.parse(localStorage.getItem("bookmarks") || "{}");
    bookmarks[post.id] = newBookmarkState;
    localStorage.setItem("bookmarks", JSON.stringify(bookmarks));

    alert(
      newBookmarkState
        ? language === "ar"
          ? "تم حفظ المنشور في المفضلة"
          : "Post saved to bookmarks"
        : language === "ar"
        ? "تم إزالة المنشور من المفضلة"
        : "Post removed from bookmarks"
    );
  };

  // دالة المشاركة
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post?.title || t("my_social_app"),
        text: post?.body?.substring(0, 100) || "",
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert(
        language === "ar"
          ? "تم نسخ الرابط إلى الحافظة"
          : "Link copied to clipboard"
      );
    }
  };

  // عرض حالة التحميل
  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Button
          onClick={() => router.back()}
          startIcon={<ArrowBack />}
          sx={{ color: "#94a3b8", mb: 3 }}
        >
          {t("back")}
        </Button>

        <Skeleton
          variant="rectangular"
          height={400}
          sx={{ borderRadius: 4, mb: 3 }}
        />
        <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 4 }} />
      </Container>
    );
  }

  // عرض رسالة الخطأ
  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 10, textAlign: "center" }}>
        <Alert
          severity="error"
          sx={{
            mb: 3,
            bgcolor: "rgba(239, 68, 68, 0.1)",
            border: "1px solid #ef4444",
            color: "#ef4444",
            borderRadius: 3,
          }}
        >
          <Typography variant="h6">{error}</Typography>
        </Alert>

        <Button
          variant="contained"
          onClick={() => router.push("/")}
          sx={{
            bgcolor: "#7c3aed",
            "&:hover": { bgcolor: "#6d28d9" },
            mr: 2,
            px: 4,
            py: 1,
          }}
        >
          {t("back_to_home")}
        </Button>

        <Button
          variant="outlined"
          onClick={fetchPostDetails}
          sx={{
            color: "#7c3aed",
            borderColor: "#7c3aed",
            "&:hover": { bgcolor: "rgba(124, 58, 237, 0.1)" },
            px: 4,
            py: 1,
          }}
        >
          {t("try_again")}
        </Button>
      </Container>
    );
  }

  // إذا لم يتم العثور على المنشور
  if (!post) {
    return (
      <Container maxWidth="md" sx={{ py: 10, textAlign: "center" }}>
        <Typography variant="h5" color="white" gutterBottom>
          {t("post_not_found")}
        </Typography>
        <Button
          variant="contained"
          onClick={() => router.push("/")}
          sx={{
            mt: 2,
            bgcolor: "#7c3aed",
            px: 4,
            py: 1,
          }}
        >
          {t("back_to_home")}
        </Button>
      </Container>
    );
  }

  const isRTL = language === "ar";

  return (
    <Fade in={!loading}>
      <Container maxWidth="md" sx={{ py: 4, minHeight: "100vh" }}>
        {/* زر العودة */}
        <Button
          onClick={() => router.back()}
          startIcon={<ArrowBack />}
          sx={{
            color: "#94a3b8",
            mb: 3,
            "&:hover": {
              color: "#7c3aed",
              bgcolor: "rgba(124, 58, 237, 0.1)",
            },
            borderRadius: 2,
            px: 2,
          }}
        >
          {t("back")}
        </Button>

        {/* بطاقة المنشور الرئيسية */}
        <PostCard post={post} refreshPosts={fetchPostDetails} />

        {/* إحصائيات المنشور */}
        <Card
          elevation={0}
          sx={{
            bgcolor: "#1e293b",
            borderRadius: 4,
            p: 3,
            mt: 3,
            border: "1px solid rgba(124, 58, 237, 0.1)",
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-around",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h4" fontWeight="bold" color="#7c3aed">
                {post.likes_count || 0}
              </Typography>
              <Typography variant="body2" color="rgba(255,255,255,0.6)">
                {t("likes")}
              </Typography>
            </Box>

            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h4" fontWeight="bold" color="#7c3aed">
                {post.comments_count || 0}
              </Typography>
              <Typography variant="body2" color="rgba(255,255,255,0.6)">
                {t("comments")}
              </Typography>
            </Box>

            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h4" fontWeight="bold" color="#7c3aed">
                {post.shares_count || 0}
              </Typography>
              <Typography variant="body2" color="rgba(255,255,255,0.6)">
                {t("shares")}
              </Typography>
            </Box>
          </Box>

          {/* أزرار التفاعل */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              gap: 2,
              mt: 3,
              flexWrap: "wrap",
            }}
          >
            <Button
              variant={liked ? "contained" : "outlined"}
              startIcon={liked ? <ThumbUp /> : <ThumbUpOutlined />}
              onClick={handleLike}
              sx={{
                color: liked ? "white" : "#7c3aed",
                borderColor: "#7c3aed",
                bgcolor: liked ? "#7c3aed" : "transparent",
                borderRadius: 3,
                px: 3,
                "&:hover": {
                  bgcolor: liked ? "#6d28d9" : "rgba(124, 58, 237, 0.1)",
                },
              }}
            >
              {liked ? t("liked") : t("like")}
            </Button>

            <Button
              variant="outlined"
              startIcon={<Share />}
              onClick={handleShare}
              sx={{
                color: "#7c3aed",
                borderColor: "#7c3aed",
                borderRadius: 3,
                px: 3,
                "&:hover": {
                  bgcolor: "rgba(124, 58, 237, 0.1)",
                },
              }}
            >
              {t("share")}
            </Button>

            <Button
              variant={bookmarked ? "contained" : "outlined"}
              startIcon={bookmarked ? <Bookmark /> : <BookmarkBorder />}
              onClick={handleBookmark}
              sx={{
                color: bookmarked ? "white" : "#7c3aed",
                borderColor: "#7c3aed",
                bgcolor: bookmarked ? "#7c3aed" : "transparent",
                borderRadius: 3,
                px: 3,
                "&:hover": {
                  bgcolor: bookmarked ? "#6d28d9" : "rgba(124, 58, 237, 0.1)",
                },
              }}
            >
              {bookmarked ? t("saved") : t("save")}
            </Button>
          </Box>
        </Card>

        {/* قسم التعليقات */}
        <Paper
          elevation={0}
          sx={{
            bgcolor: "#1e293b",
            borderRadius: 4,
            p: 3,
            mt: 3,
            border: "1px solid rgba(124, 58, 237, 0.2)",
          }}
        >
          <Typography
            variant="h5"
            sx={{
              color: "white",
              mb: 3,
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            💬 {t("comments")}
            <Chip
              label={post.comments_count || 0}
              size="small"
              sx={{
                bgcolor: "#7c3aed",
                color: "white",
                fontWeight: "bold",
              }}
            />
          </Typography>

          {/* حقل إضافة تعليق للمسجلين فقط */}
          {isAuthenticated ? (
            <Box sx={{ display: "flex", gap: 2, mb: 4 }}>
              <Avatar
                src={user?.profile_image}
                sx={{
                  width: 50,
                  height: 50,
                  border: "2px solid #7c3aed",
                  "&:hover": { borderColor: "#a78bfa" },
                }}
              />
              <Box sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  placeholder={t("add_comment")}
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleAddComment();
                    }
                  }}
                  disabled={submitting}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      color: "#e2e8f0",
                      bgcolor: "rgba(255,255,255,0.03)",
                      "& fieldset": {
                        borderColor: "rgba(255,255,255,0.1)",
                        borderRadius: 2,
                      },
                      "&:hover fieldset": {
                        borderColor: "#7c3aed",
                        boxShadow: "0 0 0 2px rgba(124, 58, 237, 0.1)",
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: "#7c3aed",
                        boxShadow: "0 0 0 3px rgba(124, 58, 237, 0.2)",
                      },
                    },
                    "& .MuiInputLabel-root": {
                      color: "rgba(255,255,255,0.5)",
                    },
                  }}
                />
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mt: 1,
                  }}
                >
                  <Typography variant="caption" color="#64748b">
                    {t("press_enter_to_send")}
                  </Typography>
                  <Button
                    variant="contained"
                    endIcon={<SendIcon />}
                    onClick={handleAddComment}
                    disabled={submitting || !commentBody.trim()}
                    sx={{
                      bgcolor: "#7c3aed",
                      "&:hover": { bgcolor: "#6d28d9" },
                      "&.Mui-disabled": {
                        bgcolor: "#4c1d95",
                        color: "rgba(255,255,255,0.5)",
                      },
                      borderRadius: 2,
                      px: 3,
                      fontWeight: "bold",
                    }}
                  >
                    {submitting ? t("sending") : t("comment")}
                  </Button>
                </Box>
              </Box>
            </Box>
          ) : (
            <Paper
              sx={{
                p: 3,
                mb: 3,
                textAlign: "center",
                bgcolor: "rgba(124, 58, 237, 0.1)",
                border: "1px dashed #7c3aed",
                borderRadius: 3,
              }}
            >
              <Typography
                variant="h6"
                color="white"
                gutterBottom
                sx={{ fontWeight: "bold" }}
              >
                {t("login_to_comment")}
              </Typography>
              <Typography variant="body2" color="#cbd5e1" sx={{ mb: 2 }}>
                {t("join_conversation")}
              </Typography>
              <Button
                variant="contained"
                onClick={() => router.push("/login")}
                sx={{
                  bgcolor: "#7c3aed",
                  "&:hover": { bgcolor: "#6d28d9" },
                  px: 4,
                  borderRadius: 2,
                }}
              >
                {t("login")}
              </Button>
            </Paper>
          )}

          <Divider sx={{ mb: 3, borderColor: "rgba(255,255,255,0.1)" }} />

          {/* قائمة التعليقات */}
          <Stack spacing={3}>
            {post.comments && post.comments.length > 0 ? (
              post.comments.map((comment) => (
                <Card
                  key={comment.id}
                  elevation={0}
                  sx={{
                    bgcolor: "rgba(255,255,255,0.02)",
                    borderRadius: 3,
                    border: "1px solid rgba(255,255,255,0.05)",
                    transition: "all 0.2s",
                    "&:hover": {
                      bgcolor: "rgba(255,255,255,0.04)",
                      transform: "translateY(-2px)",
                      borderColor: "rgba(124, 58, 237, 0.2)",
                    },
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: "flex", gap: 2 }}>
                      <Link href={`/profile/${comment.author?.id || "#"}`}>
                        <Avatar
                          src={comment.author?.profile_image}
                          sx={{
                            width: 45,
                            height: 45,
                            border: "2px solid #7c3aed",
                            "&:hover": { transform: "scale(1.1)" },
                            transition: "transform 0.2s",
                          }}
                        />
                      </Link>
                      <Box sx={{ flex: 1 }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            mb: 1,
                            alignItems: "flex-start",
                          }}
                        >
                          <Box>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                mb: 0.5,
                              }}
                            >
                              <Link
                                href={`/profile/${comment.author?.id || "#"}`}
                                style={{ textDecoration: "none" }}
                              >
                                <Typography
                                  variant="subtitle1"
                                  color="#a78bfa"
                                  fontWeight="bold"
                                  sx={{ "&:hover": { color: "#7c3aed" } }}
                                >
                                  {comment.author?.name ||
                                    comment.author?.username ||
                                    t("user")}
                                </Typography>
                              </Link>
                              {comment.author?.is_fake && (
                                <Tooltip title={t("demo_account")}>
                                  <Verified
                                    sx={{ fontSize: 16, color: "#7c3aed" }}
                                  />
                                </Tooltip>
                              )}
                            </Box>
                            {comment.author?.username && (
                              <Typography variant="caption" color="#94a3b8">
                                @{comment.author.username}
                              </Typography>
                            )}
                          </Box>
                          <Typography
                            variant="caption"
                            color="#64748b"
                            sx={{ fontStyle: "italic" }}
                          >
                            {formatDate(comment.created_at)}
                          </Typography>
                        </Box>
                        <Typography
                          variant="body1"
                          color="#e2e8f0"
                          sx={{
                            whiteSpace: "pre-wrap",
                            wordBreak: "break-word",
                            lineHeight: 1.7,
                            mt: 1,
                          }}
                        >
                          {comment.body}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Paper
                sx={{
                  p: 5,
                  textAlign: "center",
                  bgcolor: "rgba(255,255,255,0.02)",
                  border: "1px dashed rgba(255,255,255,0.1)",
                  borderRadius: 3,
                }}
              >
                <Typography
                  variant="h6"
                  color="#94a3b8"
                  gutterBottom
                  sx={{ fontWeight: "bold" }}
                >
                  {t("no_comments_yet")}
                </Typography>
                <Typography variant="body2" color="#64748b">
                  {t("be_first_to_comment")}
                </Typography>
              </Paper>
            )}
          </Stack>
        </Paper>
      </Container>
    </Fade>
  );
}
