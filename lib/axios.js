import axios from "axios";

const axiosClient = axios.create({
  baseURL: "https://tarmeezacademy.com/api/v1",
  // إلغاء إرسال الكوكيز تماماً لضمان عدم حدوث تعارض CSRF
  withCredentials: false, 
  headers: {
    "Accept": "application/json",
    //"Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosClient;