import axios from "axios";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`,
});

// ===== REQUEST INTERCEPTOR =====
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    console.log("📤 [REQUEST]", {
      method: config.method.toUpperCase(),
      url: config.url,
      baseURL: config.baseURL,
      hasToken: !!token,
      tokenPreview: token ? `${token.substring(0, 20)}...` : "NO TOKEN",
      headers: config.headers,
      data: config.data,
    });

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("✅ [AUTHORIZATION HEADER SET]", {
        header: config.headers.Authorization,
      });
    } else {
      console.warn("⚠️ [NO TOKEN FOUND] Request will likely fail");
    }

    return config;
  },
  (error) => {
    console.error("❌ [REQUEST ERROR]", error);
    return Promise.reject(error);
  }
);

// ===== RESPONSE INTERCEPTOR =====
api.interceptors.response.use(
  (response) => {
    console.log("📥 [RESPONSE SUCCESS]", {
      status: response.status,
      url: response.config.url,
      data: response.data,
    });
    return response;
  },
  (error) => {
    console.error("❌ [RESPONSE ERROR]", {
      status: error.response?.status,
      url: error.response?.config?.url,
      errorMessage: error.response?.data?.message,
      errorData: error.response?.data,
      errorCode: error.code,
    });

    // ===== HANDLE 401 - TOKEN EXPIRED =====
    if (error.response?.status === 401) {
      console.error("🔴 [UNAUTHORIZED - TOKEN EXPIRED]");
      
      // Clear tokens
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      
      console.log("🧹 [CLEARED AUTH DATA]", {
        tokenRemoved: true,
        userRemoved: true,
      });

      // Redirect to login
      if (window.location.pathname !== "/login") {
        console.log("🔄 [REDIRECTING TO LOGIN]");
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;