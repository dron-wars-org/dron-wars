import API_CONFIG from '../src/config/api.js';

describe('API_CONFIG', () => {
    it('points the vite dev server at local auth', () => {
        expect(API_CONFIG.BASE_URL).toBe('http://localhost:8080');
    });

    it('keeps auth paths relative so nginx can proxy them', () => {
        expect(API_CONFIG.ENDPOINTS.AUTH.REGISTER).toBe('/api/auth/register');
        expect(API_CONFIG.ENDPOINTS.AUTH.LOGIN).toBe('/api/auth/login');
        expect(API_CONFIG.ENDPOINTS.AUTH.REFRESH).toBe('/api/auth/refresh');
        expect(API_CONFIG.ENDPOINTS.AUTH.PROFILE).toBe('/api/auth/profile');
        expect(API_CONFIG.ENDPOINTS.AUTH.LOGOUT).toBe('/api/auth/logout');
    });
});
