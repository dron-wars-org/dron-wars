// Dev talks to auth on the machine. A production build uses the public
// path baked into the image (VITE_BASE), so the browser stays on this
// origin and nginx forwards /api to the auth Service.
const pageBase = import.meta.env.BASE_URL.replace(/\/$/, '');

const API_CONFIG = {
    BASE_URL: import.meta.env.DEV ? 'http://localhost:8080' : pageBase,
    ENDPOINTS: {
        AUTH: {
            REGISTER: '/api/auth/register',
            LOGIN: '/api/auth/login',
            REFRESH: '/api/auth/refresh',
            PROFILE: '/api/auth/profile',
            LOGOUT: '/api/auth/logout'
        }
    }
};

export default API_CONFIG;
