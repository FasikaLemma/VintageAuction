import axios from "axios";
import { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const navigate = useNavigate();

  // Configure Axios instance
  const api = axios.create({
    baseURL: "http://localhost:8081/api",
    withCredentials: true,
  });

  // Attach token to requests
useEffect(() => {
  const requestInterceptor = api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("accessToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  const responseInterceptor = api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          const { data } = await api.post("/auth/refresh-token");
          localStorage.setItem("accessToken", data.accessToken);
          setAccessToken(data.accessToken);
          originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          await logout();
          return Promise.reject(refreshError);
        }
      }

      if (error.response?.status === 403) {
        await logout();
        navigate("/login", {
          state: { error: "Your session has expired. Please login again." },
        });
      }

      return Promise.reject(error);
    }
  );

  return () => {
    api.interceptors.request.eject(requestInterceptor);
    api.interceptors.response.eject(responseInterceptor);
  };
}, []); // ← empty dependency array


const login = async ({ identifier, password }, setError) => {
  try {
    const { data } = await api.post("/auth/login", { identifier, password });
    console.log("Login response:", data);

    if (!data.success) {
      setError(data.error || "Login failed");
      return false;
    }

    const userData = { email: data.email, role: data.role };
    setAccessToken(data.accessToken);
    setUser(userData);

    localStorage.setItem("accessToken", data.accessToken);
    localStorage.setItem("user", JSON.stringify(userData));

    navigate(data.role === "ADMIN" ? "/admin" : "/dashboard");
    return true;

  } catch (err) {
    const errorMsg = err?.response?.data?.error || "Login failed. Please try again.";
    console.error("Login error:", errorMsg);
    setError(errorMsg);
    return false;
  }
};




  // Logout function
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      const storedUser = localStorage.getItem("user");
    const userRole = storedUser ? JSON.parse(storedUser).role : null;
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      setUser(null);
      setAccessToken(null);
if (userRole === "ADMIN") {
      navigate("/login");
    } else {
      navigate("/");
    }    }
  };

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = () => {
      const storedToken = localStorage.getItem("accessToken");
      const storedUser = localStorage.getItem("user");

      if (storedToken && storedUser) {
        setAccessToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    };

    initializeAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, accessToken, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
