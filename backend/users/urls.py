from django.urls import path
from . import views

urlpatterns = [
    path('users/me/', views.MeView.as_view(), name='me'),
    path('users/create/', views.CreateUserView.as_view(), name='user-create'),
    path('users/', views.ListUsersView.as_view(), name='user-list'),
    path('users/<int:pk>/', views.UserDetailView.as_view(), name='user-detail'),
]
