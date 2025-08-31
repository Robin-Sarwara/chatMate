import axios from "axios";

const baseUrl = "http://localhost:5000/api"; // Change if your backend URL is different

let getAccessToken = () => null;
let refreshAccessToken = () => Promise.resolve(null);

export const setTokenFunctions = (getter, refresher) => {
  getAccessToken = getter;
  refreshAccessToken = refresher;
};

const axiosInstance = axios.create({
  baseURL: baseUrl,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Important for sending cookies (refresh token)
});

// Attach access token to requests
axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = getAccessToken();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Refresh token on 401
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Don't retry for login, signup, or refresh-token endpoints
    const excludedEndpoints = ['/login', '/signup', '/refresh-token'];
    const isExcludedEndpoint = excludedEndpoints.some(endpoint => 
      originalRequest.url.includes(endpoint)
    );

    if (
      error.response?.status === 401 && 
      !originalRequest._retry && 
      !isExcludedEndpoint
    ) {
      originalRequest._retry = true;
      try {
        const newAccessToken = await refreshAccessToken();
        if (newAccessToken) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return axiosInstance(originalRequest);
        }
      } catch (refreshError) {
        console.log("Token refresh failed:", refreshError.response?.status);
        // Clear tokens and redirect to login if refresh fails
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;