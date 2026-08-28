from django.contrib.auth import get_user_model
from rest_framework import generics, viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.decorators import action

from .serializers import (
    UserSerializer,
    UserCreateSerializer,
    UserUpdateSerializer,
    AdminCreateUserSerializer,
    UserPreferenceSerializer,
)
from .permissions import IsAdmin


User = get_user_model()


class ListUsersView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    queryset = User.objects.all()
    serializer_class = UserSerializer


class UserDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAdminUser]
    queryset = User.objects.all()
    serializer_class = UserUpdateSerializer


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class CreateUserView(generics.CreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = UserCreateSerializer


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('-date_joined')
    serializer_class = UserSerializer

    def get_permissions(self):
        if self.action in ['create', 'list', 'partial_update', 'update', 'destroy']:
            permission_classes = [IsAuthenticated, IsAdmin]
        else:
            permission_classes = [IsAuthenticated]
        return [p() for p in permission_classes]

    def create(self, request, *args, **kwargs):
        # Admin-only user creation and default password flow
        if not (request.user and getattr(request.user, 'role', None) and request.user.role.name == 'ADMIN'):
            return Response({'detail': 'Only admins can create users.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = AdminCreateUserSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def set_preference(self, request, pk=None):
        user = self.get_object()
        serializer = UserPreferenceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        from .models import UserPreference
        UserPreference.objects.update_or_create(user=user, defaults=serializer.validated_data)
        return Response({'status': 'preference set'})

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def children_scores(self, request):
        """Return children and their band scores for a parent. Admins can pass `parent_id` param."""
        user = request.user
        parent_id = request.query_params.get('parent_id')
        from users.models import ParentStudentMap
        from exams.models import BandScore
        results = []
        # admin may query for any parent
        if parent_id and getattr(user, 'role', None) and user.role.name == 'ADMIN':
            maps = ParentStudentMap.objects.filter(parent_id=parent_id)
        else:
            # only return for self if parent
            if not getattr(user, 'role', None) or user.role.name != 'PARENT':
                return Response({'detail': 'Only parents or admins can view children scores.'}, status=status.HTTP_403_FORBIDDEN)
            maps = ParentStudentMap.objects.filter(parent=user)

        for m in maps.select_related('learner'):
            learner = m.learner
            bands = BandScore.objects.filter(user=learner).order_by('-created_at')[:10]
            results.append({
                'learner': {'id': learner.id, 'email': learner.email, 'full_name': learner.full_name},
                'bands': [{'listening': b.listening, 'reading': b.reading, 'writing': b.writing, 'overall': b.overall, 'created_at': b.created_at} for b in bands]
            })
        return Response(results)


class ChangePasswordView(generics.UpdateAPIView):
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        user = self.get_object()
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')
        if user.must_change_password and old_password is None:
            # allow admin-initial change without old password
            pass
        else:
            if not user.check_password(old_password):
                return Response({'old_password': 'Wrong password.'}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(new_password)
        user.must_change_password = False
        user.save()
        return Response({'status': 'password set'})
