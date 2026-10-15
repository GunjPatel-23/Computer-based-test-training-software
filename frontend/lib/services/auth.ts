import { BaseApiService } from './base';
import { LoginResponse, User } from '../types/api';

export class AuthService extends BaseApiService {
    async login(email: string, password: string): Promise<LoginResponse> {
        // Clear existing tokens to prevent Authorization header being sent
        if (typeof window !== 'undefined') {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user');
        }

        // Make request WITHOUT Authorization header
        const API_URL = 'http://localhost:8000';
        // Use new JWT endpoint
        const response = await fetch(`${API_URL}/api/auth/jwt/token/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ error: 'Login failed' }));
            throw new Error(error.error || error.message || error.detail || 'Invalid credentials');
        }

        const data = await response.json();
        // Parse JWT payload for user info
        const parseJwt = (token: string) => {
            try {
                const base64Url = token.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
                    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                }).join(''));
                return JSON.parse(jsonPayload);
            } catch {
                return {};
            }
        };
        const accessPayload = parseJwt(data.access);
        // Compose user object
        const user = {
            id: accessPayload.user_id,
            full_name: accessPayload.full_name,
            email: email,
            role: accessPayload.role,
            is_first_login: false // Not available in token, fallback
        };
        const loginResponse = { ...data, user };
        this.saveSession(loginResponse);
        return loginResponse;
    }

    async refreshToken() {
        // Implemented in Base, but exposed here if needed
    }

    logout() {
        if (typeof window !== 'undefined') {
            // Clear all storage
            localStorage.clear();
            sessionStorage.clear();

            // Clear all cookies
            document.cookie = 'access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
            document.cookie = 'refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';

            window.location.href = '/login';
        }
    }

    private saveSession(data: LoginResponse) {
        if (typeof window !== 'undefined') {
            localStorage.setItem('access_token', data.access);
            localStorage.setItem('refresh_token', data.refresh);
            localStorage.setItem('user', JSON.stringify(data.user));

            // Set cookie for middleware
            document.cookie = `access_token=${data.access}; path=/; max-age=3600; SameSite=Lax`;
        }
    }
}
