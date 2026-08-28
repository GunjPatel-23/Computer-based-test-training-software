from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import (
    TokenRefreshView,
)
from users.auth import CustomTokenObtainPairView

urlpatterns = [
    path('admin/', admin.site.urls),
    # JWT token endpoints (customized)
    path('api/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/', include('users.urls')),
]
from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from users import views as user_views
from exams import views as exam_views
from rest_framework_simplejwt.views import (
    TokenRefreshView,
)
from users.auth import CustomTokenObtainPairView

router = routers.DefaultRouter()
router.register(r'users', user_views.UserViewSet, basename='user')
router.register(r'tests', exam_views.TestViewSet, basename='test')
router.register(r'sections', exam_views.SectionViewSet, basename='section')
router.register(r'passages', exam_views.PassageViewSet, basename='passage')
router.register(r'questions', exam_views.QuestionViewSet, basename='question')
router.register(r'writing-submissions', exam_views.WritingSubmissionViewSet, basename='writing_submission')
router.register(r'writing-evaluations', exam_views.WritingEvaluationViewSet, basename='writing_evaluation')
router.register(r'listening-audio', exam_views.ListeningAudioViewSet, basename='listening_audio')
router.register(r'user-responses', exam_views.UserResponseViewSet, basename='user_response')
router.register(r'highlights', exam_views.HighlightViewSet, basename='highlight')
router.register(r'band-scores', exam_views.BandScoreViewSet, basename='band_score')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/', include(router.urls)),
    path('api/users/change-password/', user_views.ChangePasswordView.as_view(), name='change_password'),
]
