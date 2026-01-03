"use client";
import { Card, CardHeader, CardContent, Box, Skeleton, Divider, CardActions } from "@mui/material";
import { useTheme } from "@/app/context/ThemeContext";

export default function PostCardSkeleton() {
    const { t, language } = useTheme();

  return (
    <Card 
      elevation={0} 
      sx={{ 
        borderRadius: 7, // نفس استدارة الكارت الأصلي
        background: "linear-gradient(145deg, #0f172a 0%, #1e293b 100%)",
        border: "1px solid rgba(255, 255, 255, 0.05)",
        mb: 3
      }}
    >
      {/* رأس المنشور الوهمي */}
      <CardHeader
        avatar={
          <Skeleton 
            variant="circular" 
            width={48} height={48} 
            sx={{ bgcolor: "rgba(255,255,255,0.1)" }} 
            animation="wave" 
          />
        }
        title={
          <Skeleton 
            variant="text" 
            width="30%" 
            sx={{ bgcolor: "rgba(255,255,255,0.1)", height: 20 }} 
            animation="wave" 
          />
        }
        subheader={
          <Skeleton 
            variant="text" 
            width="15%" 
            sx={{ bgcolor: "rgba(255,255,255,0.1)" }} 
            animation="wave" 
          />
        }
      />

      {/* محتوى النص الوهمي */}
      <CardContent sx={{ pt: 0 }}>
        {/* سكيلتون للعنوان */}
        <Skeleton 
          variant="text" 
          width="50%" 
          sx={{ bgcolor: "rgba(124, 58, 237, 0.2)", mb: 1.5, height: 30 }} 
          animation="wave" 
        />
        {/* سكيلتون للمحتوى (Body) */}
        <Skeleton 
          variant="text" 
          width="100%" 
          sx={{ bgcolor: "rgba(255,255,255,0.05)" }} 
          animation="wave" 
        />
        <Skeleton 
          variant="text" 
          width="85%" 
          sx={{ bgcolor: "rgba(255,255,255,0.05)" }} 
          animation="wave" 
        />
      </CardContent>

      {/* مكان الصورة الوهمي */}
      <Box sx={{ px: 2, pb: 2 }}>
        <Skeleton 
          variant="rectangular" 
          height={350} // نفس ارتفاع CardMedia الأصلي
          sx={{ bgcolor: "rgba(255,255,255,0.05)", borderRadius: 4 }} 
          animation="wave" 
        />
      </Box>

      <Divider sx={{ mx: 3, opacity: 0.05 }} />

      {/* منطقة الأزرار الوهمية */}
      <CardActions sx={{ px: 2, py: 1.5 }}>
        <Skeleton 
          variant="rectangular" 
          width={100} 
          height={30} 
          sx={{ bgcolor: "rgba(255,255,255,0.05)", borderRadius: 2 }} 
          animation="wave" 
        />
      </CardActions>
    </Card>
  );
}