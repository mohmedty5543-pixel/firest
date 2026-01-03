"use client";
import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // دالة لتحديث البيانات من التخزين المحلي
  const refreshUser = () => {
    try {
      const savedUser = localStorage.getItem("user");
      const savedToken = localStorage.getItem("token");
      
      if (savedUser && savedToken) {
        setUser(JSON.parse(savedUser));
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Error parsing user data:", error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  // دالة تسجيل الدخول
  const login = (userData, token) => {
    try {
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("token", token);
      setUser(userData);
    } catch (error) {
      console.error("Error during login:", error);
    }
  };

  // دالة تسجيل الخروج
  const logout = () => {
    try {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setUser(null);
      console.log("User logged out successfully");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  // دالة تحديث بيانات المستخدم
  const updateUser = (updatedData) => {
    try {
      const currentUser = { ...user, ...updatedData };
      localStorage.setItem("user", JSON.stringify(currentUser));
      setUser(currentUser);
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };

  useEffect(() => {
    refreshUser();
    window.addEventListener("storage", refreshUser);
    return () => window.removeEventListener("storage", refreshUser);
  }, []);

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      refreshUser, 
      login, 
      logout, 
      updateUser,
      isAuthenticated: !!user 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};