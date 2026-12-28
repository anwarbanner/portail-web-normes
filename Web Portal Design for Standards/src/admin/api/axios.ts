import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

const instance = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false,
});

// request interceptor to attach token
instance.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('adm_session');
    if (raw) {
      const session = JSON.parse(raw);
      if (session?.token) {
        config.headers = config.headers || {};
        (config.headers as any)['Authorization'] = `Bearer ${session.token}`;
      }
    }
  } catch (e) {
    // ignore
  }
  return config;
});

// response interceptor for 401 auto-refresh
let isRefreshing = false;
let failedQueue: Array<{ resolve: Function; reject: Function }> = [];

const processQueue = (error: any, token?: string) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers['Authorization'] = `Bearer ${token}`;
            return instance(originalRequest);
          })
          .catch(console.error);
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { refreshAccessToken } = await import('./refreshToken');
        const success = await refreshAccessToken();
        if (success) {
          const raw = localStorage.getItem('adm_session');
          const token = raw ? JSON.parse(raw)?.token : '';
          processQueue(null, token);
          originalRequest.headers['Authorization'] = `Bearer ${token}`;
          return instance(originalRequest);
        } else {
          processQueue(new Error('Token refresh failed'), undefined);
          return Promise.reject(error);
        }
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default instance;
