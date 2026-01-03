"use client";
import { useTheme } from "@/app/context/ThemeContext";

import { useEffect, useState, use } from "react";
import {
  Box,
  Avatar,
  Typography,
  CircularProgress,
  Button,
  Stack,
  Divider,
  Container,
  Paper,
  Grid,
  Chip,
  Tab,
  Tabs,
  Card,
  CardContent,
  IconButton,
  Tooltip,
  Skeleton,
  Alert,
} from "@mui/material";
import axiosClient from "@/lib/axios";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import PostCard from "@/components/posts/PostCard";
import {
  Edit,
  CalendarToday,
  LocationOn,
  Link as LinkIcon,
  Person,
  PostAdd,
  Comment,
  ThumbUp,
  Share,
  Email,
  Verified,
  MoreVert,
  BookmarkBorder,
} from "@mui/icons-material";

export default function ProfilePage({ params: paramsPromise }) {
  const { t, language, formatDate } = useTheme();
  const params = use(paramsPromise);
  const userId = params.userId; 
  
  const { user: authUser } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [error, setError] = useState("");
  const [tabValue, setTabValue] = useState(0);
  const [stats, setStats] = useState({
    posts: 0,
    comments: 0,
    likes: 0,
    followers: 0,
    following: 0
  });

  // Fetch profile data
  useEffect(() => {
    const fetchProfile = async () => {
      if (!userId || userId === "[object Object]" || userId === "undefined") {
        setError(t('invalid_user_id'));
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await axiosClient.get(`/users/${userId}`);
        const userData = res.data.data;
        setProfile(userData);
        
        // Update stats
        setStats({
          posts: userData.posts_count || 0,
          comments: userData.comments_count || 0,
          likes: userData.likes_count || 0,
          followers: userData.followers_count || 0,
          following: userData.following_count || 0
        });
      } catch (err) {
        console.error("Profile Error:", err);
        setError(t('user_not_found'));
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId, t]);

  // Fetch user posts
  useEffect(() => {
    const fetchUserPosts = async () => {
      if (!userId || userId === "[object Object]") return;
      
      try {
        setPostsLoading(true);
        const res = await axiosClient.get(`/users/${userId}/posts`);
        setUserPosts(res.data.data || []);
      } catch (err) {
        console.error("Error fetching posts:", err);
      } finally {
        setPostsLoading(false);
      }
    };

    fetchUserPosts();
  }, [userId]);

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Format number
  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num;
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 4 }} />
          </Grid>
          <Grid item xs={12} md={4}>
            <Skeleton variant="circular" width={150} height={150} sx={{ mx: 'auto' }} />
          </Grid>
          <Grid item xs={12} md={8}>
            <Skeleton variant="text" height={60} />
            <Skeleton variant="text" height={40} />
            <Skeleton variant="text" height={30} />
          </Grid>
        </Grid>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ mt: 10, textAlign: 'center' }}>
        <Alert 
          severity="error" 
          sx={{ 
            mb: 3, 
            bgcolor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid #ef4444',
            borderRadius: 3,
          }}
        >
          <Typography variant="h6">{error}</Typography>
        </Alert>
        <Button 
          onClick={() => router.push("/")} 
          variant="contained"
          sx={{ 
            bgcolor: "#7c3aed", 
            "&:hover": { bgcolor: "#6d28d9" },
            px: 4,
            py: 1,
          }}
        >
          {t('back_to_home')}
        </Button>
      </Container>
    );
  }

  const isOwnProfile = authUser && String(authUser.id) === String(profile?.id);
  const isRTL = language === 'ar';

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Cover Section */}
      <Card
        elevation={0}
        sx={{
          bgcolor: "#1e293b",
          borderRadius: 4,
          overflow: 'hidden',
          border: "1px solid rgba(124, 58, 237, 0.2)",
          mb: 4,
          position: 'relative',
        }}
      >
        {/* Cover Image (يمكن إضافة صورة غلاف هنا) */}
        <Box sx={{ 
          height: 200, 
          bgcolor: "rgba(124, 58, 237, 0.1)",
          position: 'relative',
        }}>
          <Box sx={{
            position: 'absolute',
            bottom: -75,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 2,
          }}>
            <Avatar 
              src={profile?.profile_image} 
              sx={{ 
                width: 150, 
                height: 150, 
                border: "5px solid #1e293b",
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
              }}
            >
              {profile?.username?.charAt(0).toUpperCase()}
            </Avatar>
          </Box>
        </Box>

        <CardContent sx={{ pt: 8, pb: 3 }}>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} sx={{ textAlign: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                <Typography variant="h4" fontWeight="900" color="white">
                  {profile?.username}
                </Typography>
                {profile?.is_fake && (
                  <Tooltip title={t('demo_account')}>
                    <Verified sx={{ color: "#7c3aed", fontSize: 28 }} />
                  </Tooltip>
                )}
              </Box>
              
              {profile?.name && (
                <Typography variant="h6" color="rgba(255,255,255,0.8)" gutterBottom>
                  {profile.name}
                </Typography>
              )}
              
              {profile?.bio && (
                <Typography 
                  variant="body1" 
                  color="rgba(255,255,255,0.7)" 
                  sx={{ 
                    maxWidth: 600, 
                    mx: 'auto',
                    mb: 2,
                    lineHeight: 1.6,
                  }}
                >
                  {profile.bio}
                </Typography>
              )}

              {/* User Info Chips */}
              <Stack 
                direction="row" 
                spacing={1} 
                justifyContent="center" 
                flexWrap="wrap"
                sx={{ mb: 3 }}
              >
                {profile?.email && (
                  <Chip
                    icon={<Email sx={{ fontSize: 16 }} />}
                    label={profile.email}
                    size="small"
                    sx={{ 
                      bgcolor: "rgba(124, 58, 237, 0.1)",
                      color: "#a78bfa",
                    }}
                  />
                )}
                
                {profile?.created_at && (
                  <Chip
                    icon={<CalendarToday sx={{ fontSize: 16 }} />}
                    label={`${language === 'ar' ? 'منذ' : 'Joined'} ${formatDate(profile.created_at)}`}
                    size="small"
                    sx={{ 
                      bgcolor: "rgba(255,255,255,0.05)",
                      color: "rgba(255,255,255,0.7)",
                    }}
                  />
                )}
                
                {profile?.location && (
                  <Chip
                    icon={<LocationOn sx={{ fontSize: 16 }} />}
                    label={profile.location}
                    size="small"
                    sx={{ 
                      bgcolor: "rgba(255,255,255,0.05)",
                      color: "rgba(255,255,255,0.7)",
                    }}
                  />
                )}
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Stats Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: t('posts'), value: stats.posts, icon: <PostAdd />, color: "#7c3aed" },
          { label: t('comments'), value: stats.comments, icon: <Comment />, color: "#10b981" },
          { label: t('likes'), value: stats.likes, icon: <ThumbUp />, color: "#ef4444" },
          { label: t('followers'), value: stats.followers, icon: <Person />, color: "#f59e0b" },
          { label: t('following'), value: stats.following, icon: <Person />, color: "#3b82f6" },
        ].map((stat, index) => (
          <Grid item xs={6} sm={4} md={2.4} key={index}>
            <Card
              elevation={0}
              sx={{
                bgcolor: "#1e293b",
                borderRadius: 3,
                border: "1px solid rgba(255,255,255,0.05)",
                textAlign: 'center',
                p: 2,
                transition: 'all 0.3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  borderColor: stat.color,
                  boxShadow: `0 8px 20px rgba(${stat.color.slice(1)},0.2)`,
                },
              }}
            >
              <Box sx={{ 
                color: stat.color, 
                mb: 1,
                display: 'flex',
                justifyContent: 'center',
              }}>
                {stat.icon}
              </Box>
              <Typography variant="h4" fontWeight="bold" color="white">
                {formatNumber(stat.value)}
              </Typography>
              <Typography variant="caption" color="rgba(255,255,255,0.6)">
                {stat.label}
              </Typography>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Tabs Section */}
      <Paper
        elevation={0}
        sx={{
          bgcolor: "#1e293b",
          borderRadius: 3,
          border: "1px solid rgba(255,255,255,0.1)",
          mb: 4,
        }}
      >
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{
            '& .MuiTabs-indicator': {
              backgroundColor: '#7c3aed',
              height: 3,
            },
            '& .MuiTab-root': {
              color: 'rgba(255,255,255,0.5)',
              fontSize: '1rem',
              fontWeight: 500,
              py: 2,
              '&.Mui-selected': {
                color: '#7c3aed',
                fontWeight: 'bold',
              },
              '&:hover': {
                color: '#a78bfa',
                backgroundColor: 'rgba(124, 58, 237, 0.05)',
              },
            },
          }}
        >
          <Tab 
            icon={<PostAdd sx={{ mb: 0.5 }} />} 
            iconPosition="start" 
            label={`${t('posts')} (${userPosts.length})`} 
          />
          <Tab 
            icon={<Comment sx={{ mb: 0.5 }} />} 
            iconPosition="start" 
            label={t('comments')} 
          />
          <Tab 
            icon={<BookmarkBorder sx={{ mb: 0.5 }} />} 
            iconPosition="start" 
            label={t('saved')} 
          />
        </Tabs>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

        {/* Tab Content */}
        <Box sx={{ p: 3 }}>
          {tabValue === 0 && (
            <>
              {postsLoading ? (
                <Box sx={{ textAlign: 'center', py: 5 }}>
                  <CircularProgress sx={{ color: '#7c3aed' }} />
                </Box>
              ) : userPosts.length > 0 ? (
                <Stack spacing={3}>
                  {userPosts.map((post) => (
                    <PostCard 
                      key={post.id} 
                      post={post} 
                      refreshPosts={() => {}} 
                    />
                  ))}
                </Stack>
              ) : (
                <Paper
                  sx={{ 
                    p: 5, 
                    textAlign: 'center', 
                    bgcolor: 'rgba(255,255,255,0.02)',
                    border: '1px dashed rgba(255,255,255,0.1)',
                    borderRadius: 3,
                  }}
                >
                  <PostAdd sx={{ fontSize: 60, color: 'rgba(255,255,255,0.1)', mb: 2 }} />
                  <Typography variant="h6" color="white" gutterBottom>
                    {t('no_posts_yet')}
                  </Typography>
                  <Typography variant="body2" color="rgba(255,255,255,0.5)" sx={{ mb: 3 }}>
                    {isOwnProfile ? t('create_first_post') : t('user_no_posts')}
                  </Typography>
                  {isOwnProfile && (
                    <Button
                      variant="contained"
                      startIcon={<PostAdd />}
                      onClick={() => router.push('/create-post')}
                      sx={{ 
                        bgcolor: '#7c3aed',
                        '&:hover': { bgcolor: '#6d28d9' },
                        px: 4,
                        py: 1,
                      }}
                    >
                      {t('create_post')}
                    </Button>
                  )}
                </Paper>
              )}
            </>
          )}

          {tabValue === 1 && (
            <Paper
              sx={{ 
                p: 5, 
                textAlign: 'center', 
                bgcolor: 'rgba(255,255,255,0.02)',
                border: '1px dashed rgba(255,255,255,0.1)',
                borderRadius: 3,
              }}
            >
              <Comment sx={{ fontSize: 60, color: 'rgba(255,255,255,0.1)', mb: 2 }} />
              <Typography variant="h6" color="white" gutterBottom>
                {t('comments_section')}
              </Typography>
              <Typography variant="body2" color="rgba(255,255,255,0.5)">
                {t('comments_coming_soon')}
              </Typography>
            </Paper>
          )}

          {tabValue === 2 && (
            <Paper
              sx={{ 
                p: 5, 
                textAlign: 'center', 
                bgcolor: 'rgba(255,255,255,0.02)',
                border: '1px dashed rgba(255,255,255,0.1)',
                borderRadius: 3,
              }}
            >
              <BookmarkBorder sx={{ fontSize: 60, color: 'rgba(255,255,255,0.1)', mb: 2 }} />
              <Typography variant="h6" color="white" gutterBottom>
                {t('saved_posts')}
              </Typography>
              <Typography variant="body2" color="rgba(255,255,255,0.5)">
                {t('saved_posts_coming_soon')}
              </Typography>
            </Paper>
          )}
        </Box>
      </Paper>

      {/* Action Buttons */}
      {isOwnProfile && (
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 4 }}>
          <Button
            variant="contained"
            startIcon={<Edit />}
            onClick={() => router.push('/edit-profile')}
            sx={{ 
              bgcolor: '#7c3aed',
              '&:hover': { bgcolor: '#6d28d9' },
              px: 4,
              py: 1,
              borderRadius: 3,
            }}
          >
            {t('edit_profile')}
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<PostAdd />}
            onClick={() => router.push('/create-post')}
            sx={{ 
              color: '#7c3aed',
              borderColor: '#7c3aed',
              '&:hover': { 
                borderColor: '#6d28d9',
                bgcolor: 'rgba(124, 58, 237, 0.1)',
              },
              px: 4,
              py: 1,
              borderRadius: 3,
            }}
          >
            {t('create_post')}
          </Button>
        </Box>
      )}
    </Container>
  );
}