from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import UserSerializer


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # Add custom claims
        token['role'] = user.role.name if getattr(user, 'role', None) else None
        token['must_change_password'] = getattr(user, 'must_change_password', False)
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        # Include user info in response
        data['user'] = UserSerializer(self.user).data
        return data


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.exceptions import AuthenticationFailed
from django.contrib.auth import authenticate


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        request = self.context.get('request')
        # accept either 'email' or 'username' field from client
        email = attrs.get('email') or attrs.get(self.username_field) or attrs.get('username')
        password = attrs.get('password')
        if email is None or password is None:
            raise AuthenticationFailed('Email and password required')

        user = authenticate(request=request, email=email, password=password)
        if user is None:
            # fallback: try username field auth
            user = authenticate(request=request, username=email, password=password)
        if user is None:
            raise AuthenticationFailed('No active account found with the given credentials')

        # set self.user and reuse parent logic to create tokens
        self.user = user
        # SimpleJWT expects the key to match USERNAME_FIELD (email); provide it explicitly
        data = super().validate({self.username_field: user.get_username(), 'password': password})
        # add custom flags
        data['must_change_password'] = getattr(user, 'must_change_password', False)
        data['role'] = user.role.name if getattr(user, 'role', None) else None
        data['email'] = user.email
        data['user_id'] = user.id
        return data


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
