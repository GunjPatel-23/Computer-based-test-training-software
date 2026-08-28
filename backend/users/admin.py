"""
Temporarily disabled admin registrations to avoid system-check failures while creating migrations.
Restore the admin registrations in `admin.py` after initial migrations are generated.
"""

from django.contrib import admin
from .models import User, Role, UserPreference, ParentStudentMap


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
	list_display = ('name',)


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
	list_display = ('id', 'email', 'role', 'must_change_password')
	ordering = ('id',)
	search_fields = ('email',)


@admin.register(UserPreference)
class UserPreferenceAdmin(admin.ModelAdmin):
	list_display = ('user', 'font_size')


@admin.register(ParentStudentMap)
class ParentStudentMapAdmin(admin.ModelAdmin):
	list_display = ('id', 'parent', 'learner')

