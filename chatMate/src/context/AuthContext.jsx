import { createContext, useContext, useEffect, useState } from "react";
import axiosInstance, { setTokenFunctions } from "../utilis/axiosInstance";
import { showErrorToast, showSuccessToast } from "../utilis/toastMessage";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [authState, setAuthState] = useState("");

  const navigate = useNavigate();

  const refreshAccessToken = async () => {
    try {
      const response = await axiosInstance.post("/refresh-token");
      const { accessToken } = response.data;
      setAccessToken(accessToken);
      return accessToken;
    } catch (error) {
      console.log("Refresh token failed:", error.response?.status);
      // Don't show error toast on initial load
      if (accessToken) {
        showErrorToast("Session expired. Please login again.");
      }
      // Clear state without calling logout to avoid navigation conflicts
      setAccessToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    setAuthState("login");
    try {
      const response = await axiosInstance.post("/login", {
        email,
        password,
      });
      showSuccessToast("Redirecting to verification page...");
      setTimeout(() => {
        navigate("/verify-user", { replace: true, state: { email, authState } });
      }, 2000);
      return { success: true };
    } catch (error) {
      showErrorToast(
        "Login failed: " + (error.response?.data?.message || error.message)
      );
      return {
        success: false,
        error: error.response?.data?.message || error.message,
      };
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email, password, username) => {
    setLoading(true);
    setAuthState("signup");
    try {
      const response = await axiosInstance.post("/signup", {
        email,
        password,
        username,
      });
      showSuccessToast("Redirecting to verification page...");
      setTimeout(() => {
        navigate("/verify-user", { replace: true, state: { email, authState } });
      }, 2000);
      return { success: true };
    } catch (error) {
      showErrorToast(
        "Signup failed: " + (error.response?.data?.message || error.message)
      );
      return {
        success: false,
        error: error.response?.data?.message || error.message,
      };
    } finally {
      setLoading(false);
    }
  }

  const userVerification = async (email, otp) => {
    setLoading(true);
    try {
      // Validate authState
      if (!['login', 'signup'].includes(authState)) {
        throw new Error("Invalid authentication state. Please try again.");
      }

      const response = await axiosInstance.post("/verify-otp", {
        email,
        otp,
        type: authState, // Pass the authState to differentiate between login/signup
      });
      const { token, user } = response.data;
      setAccessToken(token);
      setUser(user);
      showSuccessToast(`${authState} successful`);
      navigate("/home", { replace: true });
      setAuthState(""); // Reset authState after successful verification
      return { success: true };
    } catch (error) {
      showErrorToast(
        `${authState || 'Operation'} failed: ` + (error.response?.data?.message || error.message)
      );
      return {
        success: false,
        error: error.response?.data?.message || error.message,
      };
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async (email) => {
    setLoading(true);
    try {
      // Validate authState
      if (!['login', 'signup'].includes(authState)) {
        throw new Error("Invalid authentication state. Please try again.");
      }

      await axiosInstance.post("/send-otp", { email, type: authState });
      showSuccessToast("OTP resent successfully");
    } catch (error) {
      showErrorToast(
        "Failed to resend OTP: " +
          (error.response?.data?.message || error.message)
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setTokenFunctions(() => accessToken, refreshAccessToken);
  }, [accessToken]);

  const logout = () => {
    setAccessToken(null);
    setUser(null);
    setLoading(false);
    showSuccessToast("Logged out successfully");
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    // Only try to refresh token if not on login/signup pages
    const currentPath = window.location.pathname;
    if (
      currentPath !== "/login" &&
      currentPath !== "/signup" &&
      currentPath !== "/"
    ) {
      refreshAccessToken();
    } else {
      setLoading(false);
    }
  }, []);

  const value = {
    user,
    login,
    logout,
    loading,
    refreshAccessToken,
    accessToken,
    setUser,
    isAuthenticated: !!user && !!accessToken,
    userVerification,
    resendOtp,
    authState,
    setAuthState,
    signup,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
