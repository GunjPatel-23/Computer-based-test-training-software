from django.http import JsonResponse


class MustChangePasswordMiddleware:
    """Blocks access to the API until the user changes their password on first login.

    Allows token obtain/refresh and the change-password endpoint.
    """

    def __init__(self, get_response):
        self.get_response = get_response
        self.allowed_prefixes = (
            '/api/auth/token/',
            '/api/auth/token/refresh/',
            '/api/users/change-password/',
            '/admin/',
        )

    def __call__(self, request):
        user = getattr(request, 'user', None)
        if user and user.is_authenticated:
            if getattr(user, 'must_change_password', False):
                path = request.path
                if not any(path.startswith(p) for p in self.allowed_prefixes):
                    return JsonResponse({'detail': 'Password change required'}, status=403)
        return self.get_response(request)
