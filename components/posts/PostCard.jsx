"use client";
import { useTheme } from "@/app/context/ThemeContext";

import {
  Card,
  CardHeader,
  CardContent,
  CardMedia,
  Typography,
  Avatar,
  CardActions,
  IconButton,
  Box,
  Divider,
  Button,
  Menu,
  MenuItem,
  TextField,
  InputAdornment,
  Collapse,
  Tooltip,
  Paper,
  Badge,
} from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  ChatBubbleOutline,
  FavoriteBorder,
  Favorite,
  MoreHoriz,
  Send,
  Person,
  Verified,
} from "@mui/icons-material";
import { useAuth } from "@/app/context/AuthContext";
import axiosClient from "@/lib/axios";

// Import modals
import DeletePostDialog from "./DeletePostDialog";
import EditPostModal from "./EditPostModal";

export default function PostCard({ post, refreshPosts, onPostUpdated }) {
  const { t, language, formatDate } = useTheme();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [postData, setPostData] = useState(post);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes_count || 0);
  const [isLiking, setIsLiking] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [latestComments, setLatestComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const isAuthor = user && user.id === postData.author?.id;

  // دالة تنسيق التاريخ الخاصة بالمنشور
  // في PostCard.js - استبدل دالة formatPostDate بهذا الكود:
const formatPostDate = (dateString) => {
  if (!dateString) return language === 'ar' ? 'الآن' : 'Just now';
  
  try {
    // إذا كان النص يحتوي على "ago" أو "قبل" (يعني أنه بالفعل مترجم)
    if (typeof dateString === 'string') {
      if (dateString.includes('ago') || dateString.includes('قبل')) {
        return dateString; // إرجاع النص كما هو
      }
      
      // إذا كان تنسيق ISO (يحتوي على T و :)
      if (dateString.includes('T') && dateString.includes(':')) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        const months = Math.floor(days / 30);
        const years = Math.floor(days / 365);
        
        if (language === 'ar') {
          if (years > 0) return `قبل ${years} سنة${years > 1 ? '' : ''}`;
          if (months > 0) return `قبل ${months} شهر${months > 1 ? '' : ''}`;
          if (days > 0) return `قبل ${days} يوم${days > 1 ? '' : ''}`;
          if (hours > 0) return `قبل ${hours} ساعة${hours > 1 ? '' : ''}`;
          if (minutes > 0) return `قبل ${minutes} دقيقة${minutes > 1 ? '' : ''}`;
          return 'الآن';
        } else {
          if (years > 0) return `${years} year${years > 1 ? 's' : ''} ago`;
          if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`;
          if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
          if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
          if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
          return 'Just now';
        }
      }
    }
    
    // إذا وصلنا هنا، إرجاع النص كما هو
    return dateString;
  } catch (e) {
    console.error("Date formatting error:", e, "Date string:", dateString);
    return dateString || (language === 'ar' ? 'الآن' : 'Just now');
  }
};

  useEffect(() => {
    if (user && postData.id) {
      const likedPosts = JSON.parse(localStorage.getItem("likedPosts") || "{}");
      const hasLiked = likedPosts[postData.id] === true;
      setLiked(hasLiked);
    }
  }, [user, postData.id]);

  const loadLatestComments = async () => {
    if (!showComments || latestComments.length > 0 || !postData.id) return;
    setCommentsLoading(true);
    try {
      const response = await axiosClient.get(`/posts/${postData.id}/comments`);
      const comments = response.data.data || [];
      setLatestComments(comments.slice(-3).reverse());
    } catch (error) {
      console.error("Error loading comments:", error);
    } finally {
      setCommentsLoading(false);
    }
  };

  useEffect(() => {
    if (showComments) {
      loadLatestComments();
    }
  }, [showComments]);

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!user) {
      alert(t("login_to_like"));
      router.push("/login");
      return;
    }
    setIsLiking(true);
    try {
      const newLikedState = !liked;
      setLiked(newLikedState);
      if (newLikedState) {
        setLikesCount((prev) => prev + 1);
      } else {
        setLikesCount((prev) => Math.max(0, prev - 1));
      }
      const likedPosts = JSON.parse(localStorage.getItem("likedPosts") || "{}");
      likedPosts[postData.id] = newLikedState;
      localStorage.setItem("likedPosts", JSON.stringify(likedPosts));
    } catch (error) {
      console.error("Error in handleLike:", error);
      setLiked(!liked);
      setLikesCount((prev) => (liked ? prev - 1 : prev + 1));
      alert(t("like_error"));
    } finally {
      setIsLiking(false);
    }
  };

  useEffect(() => {
    const fetchLikesCount = async () => {
      if (!postData.id) return;
      try {
        const response = await axiosClient.get(`/posts/${postData.id}`);
        const realLikesCount = response.data.data?.likes_count || 0;
        const likedPosts = JSON.parse(
          localStorage.getItem("likedPosts") || "{}"
        );
        const hasLiked = likedPosts[postData.id] === true;
        if (hasLiked) {
          if (realLikesCount < likesCount) {
            setLikesCount(realLikesCount + 1);
          }
        } else {
          setLikesCount(realLikesCount);
        }
      } catch (error) {
        console.error("Error fetching likes count:", error);
      }
    };
    fetchLikesCount();
  }, [postData.id]);

  const handleMenuOpen = (event) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => setAnchorEl(null);

  const handlePostClick = () => {
    if (postData.id) {
      router.push(`/posts/${postData.id}`);
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim() || !user || !postData.id) {
      if (!user) {
        alert(t("login_to_comment"));
        router.push("/login");
      }
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await axiosClient.post(
        `/posts/${postData.id}/comments`,
        {
          body: commentText,
        }
      );

      const newComment = {
        id: response.data.data?.id || Date.now(),
        body: commentText,
        author: {
          id: user.id,
          name: user.name || user.username,
          username: user.username,
          profile_image: user.profile_image,
        },
        created_at: new Date().toISOString(),
      };

      setLatestComments((prev) => [newComment, ...prev]);
      setPostData((prev) => ({
        ...prev,
        comments_count: (prev.comments_count || 0) + 1,
      }));

      if (onPostUpdated) {
        onPostUpdated({
          ...postData,
          comments_count: (postData.comments_count || 0) + 1,
        });
      }

      setCommentText("");
    } catch (error) {
      console.error("Error submitting comment:", error);
      alert(t("comment_failed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmitComment();
    }
  };

  const handleCommentButtonClick = (e) => {
    e.stopPropagation();
    setShowComments(!showComments);
  };

  if (authLoading) {
    return (
      <Card
        elevation={0}
        sx={{
          borderRadius: 4,
          background: "#1e293b",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          mb: 3,
          overflow: "hidden",
          p: 3,
        }}
      >
        <Typography sx={{ color: "white", textAlign: "center" }}>
          {t("loading")}
        </Typography>
      </Card>
    );
  }

  if (!postData) {
    return (
      <Card
        elevation={0}
        sx={{
          borderRadius: 4,
          background: "#1e293b",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          mb: 3,
          overflow: "hidden",
          p: 3,
        }}
      >
        <Typography sx={{ color: "white", textAlign: "center" }}>
          {t("post_not_found")}
        </Typography>
      </Card>
    );
  }

  const isRTL = language === "ar";

  return (
    <>
      <Card
        elevation={0}
        sx={{
          borderRadius: 4,
          background: "#1e293b",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          mb: 3,
          overflow: "hidden",
          transition: "0.3s",
          "&:hover": {
            borderColor: "rgba(124, 58, 237, 0.4)",
            transform: "translateY(-2px)",
          },
        }}
      >
        <CardHeader
          avatar={
            postData.author?.id ? (
              <Link
                href={`/profile/${postData.author.id}`}
                onClick={(e) => e.stopPropagation()}
              >
                <Avatar
                  src={postData.author?.profile_image}
                  sx={{ border: "2px solid #7c3aed" }}
                >
                  {postData.author?.name?.charAt(0).toUpperCase() || 
                   postData.author?.username?.charAt(0).toUpperCase() || 
                   "U"}
                </Avatar>
              </Link>
            ) : (
              <Avatar sx={{ border: "2px solid #7c3aed" }}>U</Avatar>
            )
          }
          action={
            <IconButton
              onClick={handleMenuOpen}
              sx={{ color: "rgba(255,255,255,0.5)" }}
            >
              <MoreHoriz />
            </IconButton>
          }
          title={
            postData.author?.id ? (
              <Link
                href={`/profile/${postData.author.id}`}
                style={{ textDecoration: "none" }}
                onClick={(e) => e.stopPropagation()}
              >
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 700,
                    color: "white",
                    "&:hover": { color: "#7c3aed" },
                  }}
                >
                  {postData.author?.name || postData.author?.username || t("user")}
                </Typography>
              </Link>
            ) : (
              <Typography
                variant="subtitle1"
                sx={{ fontWeight: 700, color: "white" }}
              >
                {t("user")}
              </Typography>
            )
          }
          subheader={
            <Typography
              variant="caption"
              sx={{ color: "rgba(255,255,255,0.4)" }}
            >
              {formatPostDate(postData.created_at)}
            </Typography>
          }
        />

        <Box onClick={handlePostClick} sx={{ cursor: "pointer" }}>
          <CardContent sx={{ pt: 0 }}>
            {postData.title && (
              <Typography
                variant="h6"
                sx={{ fontWeight: 800, color: "#7c3aed", mb: 1 }}
              >
                {postData.title}
              </Typography>
            )}
            <Typography
              variant="body1"
              sx={{
                color: "rgba(255,255,255,0.9)",
                whiteSpace: "pre-line",
                lineHeight: 1.6,
              }}
            >
              {postData.body?.length > 250
                ? postData.body.substring(0, 250) + "..."
                : postData.body}
            </Typography>
          </CardContent>

          {postData.image && (
            <Box sx={{ px: 2, pb: 2 }}>
              <CardMedia
                component="img"
                image={postData.image}
                sx={{
                  borderRadius: 2,
                  maxHeight: 400,
                  objectFit: "cover",
                  width: "100%",
                }}
              />
            </Box>
          )}
        </Box>

        <Divider sx={{ borderColor: "rgba(255,255,255,0.05)" }} />

        <CardActions sx={{ px: 1 }}>
          <Button
            fullWidth
            startIcon={
              <Badge
                badgeContent={likesCount > 0 ? likesCount : null}
                color="error"
                sx={{
                  "& .MuiBadge-badge": {
                    bgcolor: liked ? "#ef4444" : "#94a3b8",
                    color: "white",
                    fontSize: "0.6rem",
                    height: 16,
                    minWidth: 16,
                  },
                }}
              >
                {liked ? (
                  <Favorite sx={{ color: "#ef4444" }} />
                ) : (
                  <FavoriteBorder />
                )}
              </Badge>
            }
            onClick={handleLike}
            disabled={isLiking}
            sx={{
              color: liked ? "#ef4444" : "white",
              "&:hover": {
                color: liked ? "#dc2626" : "#7c3aed",
                "& .MuiSvgIcon-root": {
                  transform: "scale(1.1)",
                  transition: "transform 0.2s",
                },
              },
              "&.Mui-disabled": {
                color: liked ? "#ef4444" : "rgba(255,255,255,0.5)",
              },
            }}
          >
            {liked ? t("liked") : t("like")}
          </Button>
          <Button
            fullWidth
            startIcon={
              <Badge
                badgeContent={
                  postData.comments_count > 0 ? postData.comments_count : null
                }
                color="primary"
                sx={{
                  "& .MuiBadge-badge": {
                    bgcolor: "#7c3aed",
                    color: "white",
                    fontSize: "0.6rem",
                    height: 16,
                    minWidth: 16,
                  },
                }}
              >
                <ChatBubbleOutline />
              </Badge>
            }
            onClick={handleCommentButtonClick}
            sx={{
              color: showComments ? "#7c3aed" : "white",
              "&:hover": {
                color: "#7c3aed",
                "& .MuiSvgIcon-root": {
                  transform: "scale(1.1)",
                  transition: "transform 0.2s",
                },
              },
            }}
          >
            {t("comment")}
          </Button>
        </CardActions>

        <Collapse in={showComments}>
          <Box sx={{ p: 2, pt: 0 }}>
            <Divider sx={{ mb: 2, opacity: 0.2 }} />

            {user ? (
              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  mb: 2,
                  alignItems: "flex-start",
                }}
              >
                <Avatar
                  src={user.profile_image}
                  sx={{
                    width: 32,
                    height: 32,
                    border: "1px solid #7c3aed",
                    mt: 0.5,
                  }}
                />
                <TextField
                  fullWidth
                  size="small"
                  placeholder={t("add_comment")}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isSubmitting}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Tooltip title={t("press_enter_to_send")}>
                          <IconButton
                            size="small"
                            onClick={handleSubmitComment}
                            disabled={!commentText.trim() || isSubmitting}
                            sx={{
                              color: commentText.trim() ? "#7c3aed" : "gray",
                              "&:hover": { color: "#6d28d9" },
                            }}
                          >
                            <Send />
                          </IconButton>
                        </Tooltip>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      bgcolor: "rgba(255,255,255,0.03)",
                      color: "white",
                      "& fieldset": { borderColor: "rgba(255,255,255,0.1)" },
                      "&:hover fieldset": { borderColor: "#7c3aed" },
                      "&.Mui-focused fieldset": { borderColor: "#7c3aed" },
                    },
                    "& .MuiInputLabel-root": {
                      color: "rgba(255,255,255,0.5)",
                    },
                  }}
                />
              </Box>
            ) : (
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  mb: 3,
                  textAlign: "center",
                  bgcolor: "rgba(124, 58, 237, 0.1)",
                  border: "1px dashed #7c3aed",
                  borderRadius: 3,
                }}
              >
                <Typography variant="h6" sx={{ color: "white", mb: 1 }}>
                  {t("login_to_comment")}
                </Typography>
                <Typography variant="body2" sx={{ color: "#cbd5e1", mb: 2 }}>
                  {t("join_conversation")}
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => router.push("/login")}
                  sx={{
                    bgcolor: "#7c3aed",
                    "&:hover": { bgcolor: "#6d28d9" },
                    px: 4,
                  }}
                >
                  {t("login")}
                </Button>
              </Paper>
            )}

            {commentsLoading ? (
              <Typography
                variant="body2"
                sx={{ color: "gray", textAlign: "center", py: 2 }}
              >
                {t("loading_comments")}
              </Typography>
            ) : latestComments.length > 0 ? (
              <Box>
                {latestComments.map((comment) => (
                  <Box
                    key={comment.id || comment.created_at}
                    sx={{
                      display: "flex",
                      gap: 2,
                      p: 2,
                      borderRadius: 3,
                      transition: "all 0.2s",
                      "&:hover": {
                        bgcolor: "rgba(255,255,255,0.03)",
                        transform: "translateX(4px)",
                      },
                    }}
                  >
                    <Link
                      href={`/profile/${comment.author?.id || "#"}`}
                      style={{ textDecoration: "none" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Tooltip title={t("view_profile")}>
                        <Avatar
                          src={comment.author?.profile_image || ""}
                          sx={{
                            width: 40,
                            height: 40,
                            border: "2px solid transparent",
                            background:
                              "linear-gradient(45deg, #7c3aed, #a78bfa) border-box",
                            "&:hover": { transform: "scale(1.05)" },
                          }}
                        >
                          {comment.author?.name?.charAt(0) || <Person />}
                        </Avatar>
                      </Tooltip>
                    </Link>
                    <Box sx={{ flex: 1 }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          mb: 0.5,
                          flexWrap: "wrap",
                        }}
                      >
                        <Link
                          href={`/profile/${comment.author?.id || "#"}`}
                          style={{ textDecoration: "none" }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Typography
                            variant="subtitle2"
                            sx={{
                              color: "#e2e8f0",
                              fontWeight: "bold",
                              "&:hover": { color: "#a78bfa" },
                            }}
                          >
                            {comment.author?.name ||
                              comment.author?.username ||
                              t("user")}
                          </Typography>
                        </Link>

                        {comment.author?.username && (
                          <Typography
                            variant="caption"
                            sx={{ color: "#94a3b8" }}
                          >
                            @{comment.author.username}
                          </Typography>
                        )}

                        {comment.author?.is_fake && (
                          <Tooltip title={t("demo_account")}>
                            <Verified sx={{ fontSize: 14, color: "#7c3aed" }} />
                          </Tooltip>
                        )}

                        <Typography
                          variant="caption"
                          sx={{ color: "#64748b", ml: "auto" }}
                        >
                          {formatPostDate(comment.created_at)}
                        </Typography>
                      </Box>

                      <Typography
                        variant="body2"
                        sx={{
                          color: "#e2e8f0",
                          lineHeight: 1.7,
                          whiteSpace: "pre-wrap",
                          wordBreak: "break-word",
                        }}
                      >
                        {comment.body}
                      </Typography>
                    </Box>
                  </Box>
                ))}

                {postData.comments_count > 3 && (
                  <Button
                    fullWidth
                    variant="text"
                    size="small"
                    onClick={handlePostClick}
                    sx={{
                      mt: 1,
                      color: "#7c3aed",
                      "&:hover": { bgcolor: "rgba(124, 58, 237, 0.1)" },
                    }}
                  >
                    {t("view_all_comments")} ({postData.comments_count})
                  </Button>
                )}
              </Box>
            ) : (
              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  textAlign: "center",
                  bgcolor: "rgba(255,255,255,0.02)",
                  border: "1px dashed rgba(255,255,255,0.1)",
                  borderRadius: 3,
                }}
              >
                <Typography variant="h6" sx={{ color: "#94a3b8", mb: 1 }}>
                  {t("no_comments_yet")}
                </Typography>
                <Typography variant="body2" sx={{ color: "#64748b" }}>
                  {t("be_first_to_comment")}
                </Typography>
              </Paper>
            )}
          </Box>
        </Collapse>
      </Card>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: isRTL ? "left" : "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: isRTL ? "left" : "right",
        }}
      >
        {isAuthor && (
          <Box>
            <MenuItem
              onClick={() => {
                setEditModalOpen(true);
                handleMenuClose();
              }}
            >
              {t("edit")}
            </MenuItem>
            <MenuItem
              onClick={() => {
                setDeleteDialog(true);
                handleMenuClose();
              }}
              sx={{ color: "red" }}
            >
              {t("delete")}
            </MenuItem>
          </Box>
        )}
        <MenuItem onClick={handleMenuClose}>{t("copy_link")}</MenuItem>
      </Menu>

      <EditPostModal
        open={editModalOpen}
        handleClose={() => setEditModalOpen(false)}
        post={postData}
        onPostUpdated={(updated) => {
          setPostData(updated);
          if (onPostUpdated) {
            onPostUpdated(updated);
          }
        }}
        refreshPosts={refreshPosts}
      />

      <DeletePostDialog
        open={deleteDialog}
        onClose={() => setDeleteDialog(false)}
        onConfirm={async () => {
          setLoading(true);
          try {
            await axiosClient.delete(`/posts/${postData.id}`);
            if (refreshPosts) refreshPosts();
            setDeleteDialog(false);
          } catch (error) {
            console.error("Error deleting post:", error);
            alert(t("delete_error"));
          } finally {
            setLoading(false);
          }
        }}
        loading={loading}
      />
    </>
  );
}