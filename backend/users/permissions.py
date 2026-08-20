from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and getattr(request.user, 'role', None) and request.user.role.name.upper() == 'ADMIN')


class IsEvaluator(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and getattr(request.user, 'role', None) and request.user.role.name.upper() == 'EVALUATOR')


class IsLearner(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and getattr(request.user, 'role', None) and request.user.role.name.upper() == 'LEARNER')


class IsParent(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and getattr(request.user, 'role', None) and request.user.role.name.upper() == 'PARENT')
