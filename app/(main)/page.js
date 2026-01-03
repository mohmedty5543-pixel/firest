"use client";
import { useTheme } from "@/app/context/ThemeContext";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  Stack,
  Fab,
  Container,
  CircularProgress,
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Alert,
  Fade,
  Slide,
  Zoom,
  IconButton,
  Tooltip,
} from "@mui/material";
import { Add as AddIcon, Refresh, Close } from "@mui/icons-material";
import axiosClient from "@/lib/axios";
import PostCard from "@/components/posts/PostCard";
import PostModal from "@/components/posts/PostModal";
import PostCardSkeleton from "@/components/posts/PostCardSkeleton";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const { t, language } = useTheme();
  const router = useRouter();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchingMore, setFetchingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [error, setError] = useState(null);
  const [newPostsCount, setNewPostsCount] = useState(0);
  const [showNewPostsBanner, setShowNewPostsBanner] = useState(false);

  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const lastFetchTime = useRef(Date.now());
  const postsContainerRef = useRef(null);
  const observer = useRef(null);

  // Fetch posts
  const fetchPosts = useCallback(
    async (pageNum = 1, isInitial = false) => {
      if (isInitial) {
        setLoading(true);
        setError(null);
      } else {
        setFetchingMore(true);
      }

      try {
        console.log("🔄 جاري جلب المنشورات...");
        const endpoint = `/posts?limit=10&page=${pageNum}`;
        const res = await axiosClient.get(endpoint);
        const newPosts = res.data.data;
        const lastPage = res.data.meta.last_page;

        console.log("✅ تم جلب المنشورات:", newPosts.length);

        if (isInitial) {
          setPosts(newPosts);
        } else {
          setPosts((prev) => {
            const combined = [...prev, ...newPosts];
            const uniquePosts = Array.from(
              new Map(combined.map((p) => [p.id, p])).values()
            );
            return uniquePosts;
          });
        }

        setHasMore(pageNum < lastPage);
        lastFetchTime.current = Date.now();
      } catch (err) {
        console.error("❌ خطأ في جلب المنشورات:", err);
        setError(t("loading_error"));
      } finally {
        console.log("🏁 انتهى التحميل");
        setLoading(false);
        setFetchingMore(false);
      }
    },
    [t]
  );

  // Check for new posts
  const checkForNewPosts = useCallback(async () => {
    try {
      const res = await axiosClient.get("/posts?limit=5&page=1");
      const newPosts = res.data.data;
      const latestPostTime = new Date(newPosts[0]?.created_at).getTime();

      if (latestPostTime > lastFetchTime.current) {
        const count = newPosts.filter(
          (post) => new Date(post.created_at).getTime() > lastFetchTime.current
        ).length;

        if (count > 0) {
          setNewPostsCount(count);
          setShowNewPostsBanner(true);
        }
      }
    } catch (err) {
      console.error("Error checking new posts:", err);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchPosts(1, true);

    // Set up periodic check for new posts
    const interval = setInterval(checkForNewPosts, 30000);

    return () => clearInterval(interval);
  }, [fetchPosts, checkForNewPosts]);

  // Load more posts when scrolling
  useEffect(() => {
    if (!postsContainerRef.current || fetchingMore || !hasMore) return;

    const options = {
      root: null,
      rootMargin: "100px",
      threshold: 0.1,
    };

    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setPage((prev) => {
          const nextPage = prev + 1;
          fetchPosts(nextPage, false);
          return nextPage;
        });
      }
    }, options);

    if (postsContainerRef.current) {
      observer.current.observe(postsContainerRef.current);
    }

    return () => {
      if (observer.current) {
        observer.current.disconnect();
      }
    };
  }, [fetchingMore, hasMore, fetchPosts]);

  // Refresh posts
  const refreshPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await fetchPosts(1, true);
      setShowNewPostsBanner(false);
      setNewPostsCount(0);
    } catch (err) {
      console.error("Error refreshing posts:", err);
    }
  }, [fetchPosts]);

  // Update single post
  const updateSinglePost = useCallback((updatedPost) => {
    setPosts((prevPosts) => {
      const postIndex = prevPosts.findIndex((p) => p.id === updatedPost.id);

      if (postIndex === -1) {
        return [updatedPost, ...prevPosts];
      }

      const updatedPostWithAllProps = {
        ...prevPosts[postIndex],
        ...updatedPost,
        title: updatedPost.title || prevPosts[postIndex].title,
        body: updatedPost.body || prevPosts[postIndex].body,
        image: updatedPost.image || prevPosts[postIndex].image,
      };

      const newPosts = [...prevPosts];
      newPosts[postIndex] = updatedPostWithAllProps;
      return [...newPosts];
    });
  }, []);

  // Handle new posts banner click
  const handleShowNewPosts = () => {
    refreshPosts();
  };

  const isRTL = language === "ar";
  const isEmpty = !loading && posts.length === 0 && !error;

  console.log("📊 حالة التحميل:", { loading, posts: posts.length, error });

  return (
    <Container
      maxWidth="sm"
      sx={{ py: 3, position: "relative", minHeight: "100vh" }}
    >
      {/* Header Section */}
      <Card
        elevation={0}
        sx={{
          bgcolor: "#1e293b",
          borderRadius: 3,
          mb: 3,
          border: "1px solid rgba(124, 58, 237, 0.2)",
          overflow: "visible",
        }}
      >
        <CardContent sx={{ p: 2.5 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 1,
            }}
          >
            <Typography variant="h5" fontWeight="bold" color="white">
              {t("home")}
            </Typography>

            <Box sx={{ display: "flex", gap: 1 }}>
              <Tooltip title={t("refresh")}>
                <IconButton
                  onClick={refreshPosts}
                  disabled={loading}
                  sx={{
                    color: "#7c3aed",
                    "&:hover": {
                      bgcolor: "rgba(124, 58, 237, 0.1)",
                    },
                  }}
                >
                  <Refresh />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          <Typography
            variant="body2"
            color="rgba(255,255,255,0.6)"
            sx={{ mb: 1 }}
          >
            {language === "ar"
              ? "أحدث المنشورات من المجتمع"
              : "Latest posts from the community"}
          </Typography>
        </CardContent>
      </Card>

      {/* New Posts Banner */}
      {showNewPostsBanner && (
        <Alert
          severity="info"
          action={
            <>
              <Button
                color="inherit"
                size="small"
                onClick={handleShowNewPosts}
                sx={{ fontWeight: "bold" }}
              >
                {language === "ar" ? "عرض" : "Show"}
              </Button>
              <IconButton
                size="small"
                onClick={() => setShowNewPostsBanner(false)}
                sx={{ ml: 1 }}
              >
                <Close fontSize="small" />
              </IconButton>
            </>
          }
          sx={{
            mb: 3,
            bgcolor: "rgba(124, 58, 237, 0.1)",
            border: "1px solid #7c3aed",
            borderRadius: 3,
            color: "white",
            "& .MuiAlert-icon": {
              color: "#7c3aed",
            },
          }}
        >
          <Typography variant="body2" fontWeight="medium">
            {newPostsCount}{" "}
            {language === "ar" ? "منشور جديد متاح" : "new posts available"}
          </Typography>
        </Alert>
      )}

      {/* Error Message */}
      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            bgcolor: "rgba(239, 68, 68, 0.1)",
            border: "1px solid #ef4444",
            borderRadius: 3,
            color: "#ef4444",
          }}
        >
          {error}
          <Button
            size="small"
            onClick={refreshPosts}
            sx={{
              ml: 2,
              color: "#ef4444",
              borderColor: "#ef4444",
              "&:hover": {
                bgcolor: "rgba(239, 68, 68, 0.1)",
              },
            }}
            variant="outlined"
          >
            {t("try_again")}
          </Button>
        </Alert>
      )}

      {/* Posts List */}
      <Stack spacing={3}>
        {loading ? (
          <>
            {[1, 2, 3].map((n) => (
              <PostCardSkeleton key={n} />
            ))}
          </>
        ) : isEmpty ? (
          <Card
            elevation={0}
            sx={{
              bgcolor: "#1e293b",
              borderRadius: 3,
              border: "1px dashed rgba(255,255,255,0.1)",
              p: 6,
              textAlign: "center",
            }}
          >
            <Typography variant="h6" color="white" gutterBottom>
              {t("no_posts_found")}
            </Typography>
            <Typography
              variant="body2"
              color="rgba(255,255,255,0.5)"
              sx={{ mb: 3 }}
            >
              {t("be_first_to_post")}
            </Typography>
            {isAuthenticated ? (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenModal(true)}
                sx={{
                  bgcolor: "#7c3aed",
                  "&:hover": { bgcolor: "#6d28d9" },
                  px: 4,
                  py: 1,
                }}
              >
                {t("create_first_post")}
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={() => router.push("/login")}
                sx={{
                  bgcolor: "#7c3aed",
                  "&:hover": { bgcolor: "#6d28d9" },
                  px: 4,
                  py: 1,
                }}
              >
                {t("login_to_post")}
              </Button>
            )}
          </Card>
        ) : (
          <>
            {posts.map((post, index) => (
              <PostCard
                key={`${post.id}-${index}`}
                post={post}
                refreshPosts={refreshPosts}
                onPostUpdated={updateSinglePost}
              />
            ))}
          </>
        )}

        {/* Loading More Indicator */}
        {fetchingMore && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={30} sx={{ color: "#7c3aed" }} />
          </Box>
        )}

        {/* No More Posts Message */}
        {!hasMore && posts.length > 0 && !loading && (
          <Typography
            variant="body2"
            color="rgba(255,255,255,0.5)"
            textAlign="center"
            sx={{ py: 4, fontStyle: "italic" }}
          >
            {language === "ar"
              ? "لقد وصلت إلى نهاية التغذية"
              : "You have reached the end of the feed"}
          </Typography>
        )}

        {/* Observer element for infinite scroll */}
        <div ref={postsContainerRef} style={{ height: "1px" }} />
      </Stack>

      {/* Create Post FAB */}
      {isAuthenticated && !authLoading && (
        <Fab
          color="primary"
          onClick={() => setOpenModal(true)}
          sx={{
            position: "fixed",
            bottom: 30,
            right: 30,
            bgcolor: "#7c3aed",
            "&:hover": {
              bgcolor: "#6d28d9",
              transform: "scale(1.1)",
              boxShadow: "0 8px 25px rgba(124, 58, 237, 0.4)",
            },
            transition: "all 0.3s ease",
            zIndex: 1000,
            boxShadow: "0 4px 15px rgba(124, 58, 237, 0.3)",
            width: 56,
            height: 56,
          }}
        >
          <AddIcon />
        </Fab>
      )}

      {/* Login Prompt FAB for non-authenticated users */}
      {!isAuthenticated && !authLoading && (
        <Fab
          variant="extended"
          onClick={() => router.push("/login")}
          sx={{
            position: "fixed",
            bottom: 30,
            right: 30,
            bgcolor: "#7c3aed",
            color: "white",
            "&:hover": {
              bgcolor: "#6d28d9",
              transform: "scale(1.05)",
            },
            transition: "all 0.3s ease",
            zIndex: 1000,
            px: 3,
          }}
        >
          <AddIcon sx={{ mr: 1 }} />
          {t("create_post")}
        </Fab>
      )}

      {/* Post Modal */}
      <PostModal
        open={openModal}
        handleClose={() => setOpenModal(false)}
        refreshPosts={refreshPosts}
      />
    </Container>
  );
}
