// app/context/ThemeContext.js
"use client";

import { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // حالة المظهر (فاتح/داكن)
  const [mode, setMode] = useState("dark");

  // حالة اللغة
  const [language, setLanguage] = useState("en");

  // مكتبة الترجمة الشاملة لكل التطبيق
  const translations = {
    // التنقل
    login: { en: "Log in", ar: "تسجيل الدخول" },
    logout: { en: "Logout", ar: "تسجيل الخروج" },
    profile: { en: "Profile", ar: "الملف الشخصي" },
    create_account: { en: "Create Account", ar: "إنشاء حساب" },
    settings: { en: "Settings", ar: "الإعدادات" },
    light_mode: { en: "Light Mode", ar: "الوضع الفاتح" },
    dark_mode: { en: "Dark Mode", ar: "الوضع الداكن" },
    arabic: { en: "Arabic", ar: "العربية" },
    english: { en: "English", ar: "الإنجليزية" },
    my_social_app: { en: "My Social App", ar: "تطبيقي الاجتماعي" },
    register: { en: "Register", ar: "تسجيل" },
    home: { en: "Home", ar: "الرئيسية" },

    // الصفحة الرئيسية
    posts: { en: "Posts", ar: "المنشورات" },
    no_posts: { en: "No posts available", ar: "لا توجد منشورات" },
    post_now: { en: "Post Now", ar: "انشر الآن" },
    add_post: { en: "Add Post", ar: "إضافة منشور" },
    whats_on_your_mind: {
      en: "What's on your mind?",
      ar: "ما الذي يدور في ذهنك؟",
    },
    title: { en: "Title", ar: "العنوان" },
    content: { en: "Content", ar: "المحتوى" },
    refresh: { en: "Refresh", ar: "تحديث" },
    recent: { en: "Recent", ar: "الأحدث" },
    popular: { en: "Popular", ar: "الأكثر شعبية" },
    trending: { en: "Trending", ar: "الشائع" },
    show_new: { en: "Show New", ar: "عرض الجديد" },
    new_posts_available: {
      en: "new posts available",
      ar: "منشورات جديدة متاحة",
    },
    no_posts_found: { en: "No posts found", ar: "لم يتم العثور على منشورات" },
    be_first_to_post: {
      en: "Be the first to share something with the community!",
      ar: "كن أول من يشارك شيئاً مع المجتمع!",
    },
    login_to_post: {
      en: "Log in to create a post",
      ar: "سجل الدخول لإنشاء منشور",
    },
    create_first_post: {
      en: "Create Your First Post",
      ar: "أنشئ أول منشور لك",
    },
    no_more_posts: {
      en: "You have reached the end of the feed",
      ar: "لقد وصلت إلى نهاية التغذية",
    },
    create_post: { en: "Create Post", ar: "إنشاء منشور" },

    // تفاصيل المنشور
    comments: { en: "Comments", ar: "التعليقات" },
    add_comment: { en: "Add a comment...", ar: "أضف تعليقاً..." },
    press_enter_to_send: {
      en: "Press Enter to send",
      ar: "اضغط Enter للإرسال",
    },
    sending: { en: "Sending...", ar: "جاري الإرسال..." },
    comment: { en: "Comment", ar: "تعليق" },
    view_all_comments: { en: "View all comments", ar: "عرض كل التعليقات" },
    no_comments_yet: { en: "No comments yet", ar: "لا توجد تعليقات بعد" },
    be_first_to_comment: {
      en: "Be the first to comment on this post",
      ar: "كن أول من يعلق على هذا المنشور",
    },
    back: { en: "Back", ar: "العودة" },
    back_to_home: { en: "Back to Home", ar: "العودة للرئيسية" },
    try_again: { en: "Try Again", ar: "إعادة المحاولة" },

    // البروفايل
    posts_count: { en: "Posts", ar: "منشورات" },
    comments_count: { en: "Comments", ar: "تعليقات" },
    user_posts: { en: "'s Posts", ar: "منشورات " },
    no_user_posts: {
      en: "No posts from this user yet",
      ar: "لا توجد منشورات لهذا المستخدم بعد",
    },
    followers: { en: "Followers", ar: "متابعون" },
    following: { en: "Following", ar: "يتابع" },
    no_posts_yet: { en: "No posts yet", ar: "لا توجد منشورات بعد" },
    create_first_post: {
      en: "Create your first post to share with the community!",
      ar: "أنشئ منشورك الأول لتشاركه مع المجتمع!",
    },
    user_no_posts: {
      en: "This user has not created any posts yet.",
      ar: "هذا المستخدم لم ينشئ أي منشورات بعد.",
    },
    edit_profile: { en: "Edit Profile", ar: "تعديل الملف" },
    comments_section: { en: "Comments Section", ar: "قسم التعليقات" },
    comments_coming_soon: {
      en: "Comments will be displayed here soon.",
      ar: "ستظهر التعليقات هنا قريباً.",
    },
    saved_posts: { en: "Saved Posts", ar: "المنشورات المحفوظة" },
    saved_posts_coming_soon: {
      en: "Your saved posts will appear here.",
      ar: "ستظهر منشوراتك المحفوظة هنا.",
    },

    // المودالات
    edit_post: { en: "Edit Post", ar: "تعديل المنشور" },
    save_changes: { en: "Save Changes", ar: "حفظ التغييرات" },
    updating: { en: "Updating...", ar: "جاري التحديث..." },
    change_image: { en: "Change Image", ar: "تغيير الصورة" },
    add_change_image: {
      en: "Add/Change Image (Optional)",
      ar: "إضافة/تغيير صورة (اختياري)",
    },
    remove_new_image: { en: "Remove new image", ar: "إزالة الصورة الجديدة" },
    current_image: { en: "Current image:", ar: "الصورة الحالية:" },
    no_image_currently: { en: "No image currently", ar: "لا توجد صورة حالياً" },
    post_updated_successfully: {
      en: "Post updated successfully!",
      ar: "تم تحديث المنشور بنجاح!",
    },

    delete_post: { en: "Delete Post", ar: "حذف المنشور" },
    confirm_delete: { en: "Confirm Delete", ar: "تأكيد الحذف" },
    delete_confirmation: {
      en: "Are you sure you want to delete this post? This action cannot be undone later.",
      ar: "هل أنت متأكد من حذف هذا المنشور؟ لا يمكن التراجع عن هذا الإجراء لاحقاً.",
    },
    cancel: { en: "Cancel", ar: "إلغاء" },

    // الأخطاء والرسائل
    post_not_found: {
      en: "Post not found or has been deleted",
      ar: "المنشور غير موجود أو تم حذفه",
    },
    no_permission: {
      en: "You don't have permission to view this post",
      ar: "ليس لديك صلاحية لعرض هذا المنشور",
    },
    login_to_view: {
      en: "You must be logged in to view this post",
      ar: "يجب تسجيل الدخول لعرض هذا المنشور",
    },
    loading_error: {
      en: "An error occurred while loading the post",
      ar: "حدث خطأ في تحميل المنشور",
    },
    connection_error: {
      en: "Unable to connect to server. Check your internet connection",
      ar: "تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت",
    },
    unexpected_error: {
      en: "An unexpected error occurred",
      ar: "حدث خطأ غير متوقع",
    },
    invalid_user_id: { en: "Invalid user ID", ar: "معرف مستخدم غير صالح" },
    user_not_found: {
      en: "Sorry, this user does not exist.",
      ar: "عذراً، هذا المستخدم غير موجود.",
    },
    invalid_post_id: { en: "Invalid post ID", ar: "معرف منشور غير صالح" },
    no_post_data: {
      en: "No post data found",
      ar: "لم يتم العثور على بيانات المنشور",
    },
    comment_failed: {
      en: "An error occurred while adding the comment",
      ar: "حدث خطأ أثناء إضافة التعليق",
    },

    // الأزرار والميزات
    like: { en: "Like", ar: "إعجاب" },
    liked: { en: "Liked", ar: "معجب" },
    reply: { en: "Reply", ar: "رد" },
    share: { en: "Share", ar: "مشاركة" },
    copy_link: { en: "Copy Link", ar: "نسخ الرابط" },
    edit: { en: "Edit", ar: "تعديل" },
    delete: { en: "Delete", ar: "حذف" },
    likes: { en: "Likes", ar: "إعجابات" },
    shares: { en: "Shares", ar: "مشاركات" },
    saved: { en: "Saved", ar: "محفوظ" },
    save: { en: "Save", ar: "حفظ" },
    Last_Posts: { en: "Last Posts", ar: "آخر المنشورات" },

    // رسائل المصادقة
    login_to_like: {
      en: "You must log in to like",
      ar: "يجب تسجيل الدخول للإعجاب",
    },
    login_to_comment: {
      en: "You must be logged in to add a comment",
      ar: "يجب تسجيل الدخول لإضافة تعليق",
    },
    join_conversation: {
      en: "Join the conversation and share your thoughts",
      ar: "انضم للمحادثة وشاركنا رأيك",
    },

    // التحميل
    loading: { en: "Loading...", ar: "جاري التحميل..." },
    loading_comments: {
      en: "Loading comments...",
      ar: "جاري تحميل التعليقات...",
    },

    // المستخدم
    user: { en: "User", ar: "مستخدم" },
    demo_account: { en: "Demo Account", ar: "حساب تجريبي" },
  };

  // تحميل التفضيلات عند البدء
  useEffect(() => {
    const savedMode = localStorage.getItem("theme-mode");
    const savedLang = localStorage.getItem("app-language");

    if (savedMode) setMode(savedMode);
    if (savedLang) {
      setLanguage(savedLang);
      applyLanguageToDocument(savedLang);
    }
  }, []);

  // تطبيق اللغة على document
  const applyLanguageToDocument = (lang) => {
    if (typeof document !== "undefined") {
      document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
      document.documentElement.lang = lang;
    }
  };

  // دالة تنسيق التاريخ
 // إصدار مبسط ومضمون
// في ThemeContext.js - استبدل دالة formatDate بهذا الكود
const formatDate = (dateInput) => {
  if (!dateInput) return language === "ar" ? "الآن" : "Just now";

  let timestamp;

  // 1️⃣ normalize timestamp
  if (typeof dateInput === "number") {
    timestamp = dateInput < 1e12 ? dateInput * 1000 : dateInput;
  } else if (typeof dateInput === "string") {
    if (/^\d+$/.test(dateInput)) {
      const num = Number(dateInput);
      timestamp = num < 1e12 ? num * 1000 : num;
    } else {
      timestamp = Date.parse(dateInput);
    }
  }

  if (!timestamp || isNaN(timestamp)) {
    return language === "ar" ? "الآن" : "Just now";
  }

  const now = Date.now();
  let diffMs = now - timestamp;

  // 2️⃣ future date
  if (diffMs < 0) {
    return language === "ar" ? "بعد قليل" : "In a moment";
  }

  const sec = Math.floor(diffMs / 1000);
  const min = Math.floor(sec / 60);
  const hour = Math.floor(min / 60);
  const day = Math.floor(hour / 24);

  // 3️⃣ Arabic plural helper
  const ar = (n, one, two, many) => {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n <= 10) return many;
    return one;
  };

  if (language === "ar") {
    if (day >= 365) {
      const y = Math.floor(day / 365);
      return `قبل ${y} ${ar(y, "سنة", "سنتين", "سنوات")}`;
    }
    if (day >= 30) {
      const m = Math.floor(day / 30);
      return `قبل ${m} ${ar(m, "شهر", "شهرين", "أشهر")}`;
    }
    if (day >= 7) {
      const w = Math.floor(day / 7);
      return `قبل ${w} ${ar(w, "أسبوع", "أسبوعين", "أسابيع")}`;
    }
    if (day > 0) return `قبل ${day} يوم`;
    if (hour > 0) return `قبل ${hour} ساعة`;
    if (min > 0) return `قبل ${min} دقيقة`;
    return "الآن";
  }

  // EN
  if (day >= 365) return `${Math.floor(day / 365)} years ago`;
  if (day >= 30) return `${Math.floor(day / 30)} months ago`;
  if (day >= 7) return `${Math.floor(day / 7)} weeks ago`;
  if (day > 0) return `${day} days ago`;
  if (hour > 0) return `${hour} hours ago`;
  if (min > 0) return `${min} minutes ago`;
  return "Just now";
};


  // دالة تنسيق تاريخ مفصل
  const formatDetailedDate = (dateString) => {
    if (!dateString) return "";

    try {
      const date = new Date(dateString);
      const options = {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      };

      if (language === "ar") {
        return date.toLocaleDateString("ar-SA", {
          ...options,
          weekday: "long",
        });
      } else {
        return date.toLocaleDateString("en-US", {
          ...options,
          weekday: "long",
        });
      }
    } catch (error) {
      return dateString;
    }
  };

  // تغيير المظهر
  const toggleTheme = () => {
    const newMode = mode === "dark" ? "light" : "dark";
    setMode(newMode);
    localStorage.setItem("theme-mode", newMode);
  };

  // تغيير اللغة
  const toggleLanguage = () => {
    const newLang = language === "en" ? "ar" : "en";
    setLanguage(newLang);
    localStorage.setItem("app-language", newLang);
    applyLanguageToDocument(newLang);
  };

  // تغيير اللغة مباشرة
  const changeLanguage = (lang) => {
    if (lang === "ar" || lang === "en") {
      setLanguage(lang);
      localStorage.setItem("app-language", lang);
      applyLanguageToDocument(lang);
    }
  };

  // دالة الترجمة
  const t = (key) => {
    return translations[key]?.[language] || key;
  };

  return (
    <ThemeContext.Provider
      value={{
        mode,
        language,
        toggleTheme,
        toggleLanguage,
        changeLanguage,
        t,
        formatDate,
        formatDetailedDate,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
