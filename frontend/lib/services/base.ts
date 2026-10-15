const getApiBaseUrl = () => {
    return 'http://localhost:8000';
};

export class BaseApiService {
    protected getHeaders(body?: any): HeadersInit {
        const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
        // Only set Content-Type if not FormData
        const isFormData = typeof window !== 'undefined' && body instanceof FormData;
        return {
            ...(!isFormData && { 'Content-Type': 'application/json' }),
            ...(token && { 'Authorization': `Bearer ${token}` })
        };
    }

    public async request<T>(endpoint: string, options: RequestInit = {}, retries = 3): Promise<T> {
        let lastError: any;

        for (let i = 0; i < retries; i++) {
            try {
                const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
                    ...options,
                    headers: {
                        ...this.getHeaders(options.body),
                        ...options.headers
                    }
                });

                if (response.status === 401 && !endpoint.includes('login')) {
                    // Simple refresh logic - no retry loop for auth failure unless handled
                    await this.refreshToken();
                    // One-time retry after refresh
                    const retryToken = localStorage.getItem('access_token');
                    if (!retryToken) throw new Error('Session expired');

                    const retryResponse = await fetch(`${getApiBaseUrl()}${endpoint}`, {
                        ...options,
                        headers: {
                            ...this.getHeaders(),
                            'Authorization': `Bearer ${retryToken}`,
                            ...options.headers
                        }
                    });

                    if (!retryResponse.ok) {
                        const error = await retryResponse.json().catch(() => ({ message: 'Request failed after retry' }));
                        throw new Error(error.message || error.detail || 'API request failed');
                    }
                    return retryResponse.json();
                }

                if (response.status >= 500) {
                    // Throw to trigger catch block for retry
                    throw new Error(`Server error: ${response.status}`);
                }

                if (response.status === 204) {
                    return {} as T;
                }

                if (!response.ok) {
                    const error = await response.json().catch(() => ({ message: 'Request failed' }));
                    // Don't retry 4xx errors
                    throw new Error(error.error || error.message || error.detail || 'API request failed');
                }

                // Handle empty responses safely
                const text = await response.text();
                return text ? JSON.parse(text) : {} as T;

            } catch (error: any) {
                lastError = error;
                const isNetworkError = error.message === 'Failed to fetch' || error.message.includes('Network request failed');
                const isServerError = error.message.includes('Server error');

                // Only retry network errors or 5xx
                if ((isNetworkError || isServerError) && i < retries - 1) {
                    const backoff = Math.pow(2, i) * 1000;
                    console.warn(`Request failed, retrying in ${backoff}ms... (${i + 1}/${retries})`);
                    await new Promise(resolve => setTimeout(resolve, backoff));
                    continue;
                }

                // For other errors (4xx) or max retries exceeded, throw
                throw error;
            }
        }

        throw lastError;
    }

    protected async refreshToken() {
        if (typeof window === 'undefined') return;
        const refresh = localStorage.getItem('refresh_token');
        if (!refresh) {
            window.location.href = '/login';
            return;
        }

        try {
            const res = await fetch(`${getApiBaseUrl()}/api/auth/jwt/refresh/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh })
            });
            if (res.ok) {
                const data = await res.json();
                localStorage.setItem('access_token', data.access);
                // Also update the refresh token if provided
                if (data.refresh) {
                    localStorage.setItem('refresh_token', data.refresh);
                }
            } else {
                localStorage.clear();
                window.location.href = '/login';
            }
        } catch {
            localStorage.clear();
            window.location.href = '/login';
        }
    }
}
