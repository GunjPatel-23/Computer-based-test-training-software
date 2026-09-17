"""
User profile views for evaluator interface.
Provides user listing, per-user test history, and progress time-series data.
"""
from datetime import timedelta
from rest_framework import viewsets, status
from django.db.models import Count
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from apps.users.permissions import IsEvaluator
from apps.users.models import User
from apps.core.models import UserAttempt
from apps.scoring.models import Scorecard


def _build_attempt_entry(attempt):
    """Build serialisable dict for a single UserAttempt."""
    scorecard_data = None
    try:
        sc = attempt.scorecard
        scorecard_data = {
            'id': sc.id,
            'overall_band': float(sc.overall_band) if sc.overall_band else None,
            'reading_band': float(sc.reading_band) if sc.reading_band else None,
            'listening_band': float(sc.listening_band) if sc.listening_band else None,
            'writing_band': float(sc.writing_band) if sc.writing_band else None,
            'speaking_band': float(sc.speaking_band) if sc.speaking_band else None,
            'is_final': sc.is_final,
        }
    except Scorecard.DoesNotExist:
        pass

    return {
        'id': attempt.id,
        'test_title': attempt.test.title,
        'started_at': attempt.started_at,
        'submitted_at': attempt.submitted_at,
        'status': attempt.status,
        'selected_modules': attempt.selected_modules or [],
        'is_practice': attempt.is_practice,
        'scorecard': scorecard_data,
    }


def _get_period_start(period, start_param=None):
    """Return the start datetime for the requested period."""
    from django.utils import timezone
    now = timezone.now()
    if period == 'today':
        return now.replace(hour=0, minute=0, second=0, microsecond=0)
    elif period == 'week':
        return now - timedelta(days=7)
    elif period == 'month':
        return now - timedelta(days=30)
    elif period == 'year':
        return now - timedelta(days=365)
    elif period == 'custom' and start_param:
        from django.utils.dateparse import parse_datetime, parse_date
        dt = parse_datetime(start_param) or parse_date(start_param)
        if dt:
            import datetime
            if isinstance(dt, datetime.date) and not isinstance(dt, datetime.datetime):
                from django.utils.timezone import make_aware
                dt = make_aware(datetime.datetime.combine(dt, datetime.time.min))
            return dt
    # default: last 30 days
    return now - timedelta(days=30)


class UserProfileViewSet(viewsets.ViewSet):
    """
    Evaluator-side user listing and profile endpoints.
    GET /api/evaluator/users/                  → list all users
    GET /api/evaluator/users/{id}/             → user profile + attempt history
    GET /api/evaluator/users/{id}/progress/   → time-series band scores
    """
    permission_classes = [IsAuthenticated, IsEvaluator]

    def list(self, request):
        """List all users with optional ?role= filter and ?search= text search."""
        qs = User.objects.all().order_by('full_name')

        role = request.query_params.get('role')
        if role:
            qs = qs.filter(role=role.upper())

        search = request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(full_name__icontains=search) | qs.filter(email__icontains=search)

        qs = qs.annotate(attempt_count=Count('attempts'))

        data = []
        for u in qs:
            data.append({
                'id': u.id,
                'full_name': u.full_name,
                'email': u.email,
                'role': u.role,
                'is_active': u.is_active,
                'attempt_count': u.attempt_count,
            })

        return Response(data)

    def retrieve(self, request, pk=None):
        """Return user info + recent attempt history with scorecards (limited to 20)."""
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        attempts = (
            UserAttempt.objects
            .filter(user=user)
            .select_related('test', 'scorecard')
            .order_by('-started_at')
            [:20]  # Limit to recent 20 attempts for faster response
        )

        attempt_list = [_build_attempt_entry(a) for a in attempts]

        # Aggregate stats from ALL attempts (not just the recent 20 displayed)
        all_attempts = UserAttempt.objects.filter(user=user).select_related('scorecard')
        scores_with_band = [
            float(a.scorecard.overall_band)
            for a in all_attempts
            if a.scorecard and a.scorecard.overall_band is not None
        ]
        stats = {
            'total_attempts': all_attempts.count(),
            'evaluated_attempts': len(scores_with_band),
            'latest_overall': scores_with_band[0] if scores_with_band else None,
            'highest_overall': max(scores_with_band) if scores_with_band else None,
            'average_overall': round(sum(scores_with_band) / len(scores_with_band) * 2) / 2 if scores_with_band else None,
        }

        return Response({
            'user': {
                'id': user.id,
                'full_name': user.full_name,
                'email': user.email,
                'role': user.role,
                'is_active': user.is_active,
            },
            'attempts': attempt_list,
            'stats': stats,
        })

    @action(detail=True, methods=['get'])
    def progress(self, request, pk=None):
        """
        Return time-series band scores for chart rendering.
        Query params:
          period: today | week | month | year | custom  (default: month)
          start: datetime string (required when period=custom)
          end: datetime string (optional, defaults to now)
        """
        from django.utils import timezone

        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        period = request.query_params.get('period', 'month')
        start_param = request.query_params.get('start')
        end_param = request.query_params.get('end')

        start_dt = _get_period_start(period, start_param)
        end_dt = timezone.now()
        if end_param:
            from django.utils.dateparse import parse_datetime, parse_date
            import datetime
            dt = parse_datetime(end_param) or parse_date(end_param)
            if dt:
                if isinstance(dt, datetime.date) and not isinstance(dt, datetime.datetime):
                    from django.utils.timezone import make_aware
                    dt = make_aware(datetime.datetime.combine(dt, datetime.time.max))
                end_dt = dt

        attempts = (
            UserAttempt.objects
            .filter(user=user, started_at__gte=start_dt, started_at__lte=end_dt)
            .select_related('test', 'scorecard')
            .order_by('started_at')
        )

        data_points = []
        for attempt in attempts:
            sc = None
            try:
                sc = attempt.scorecard
            except Scorecard.DoesNotExist:
                pass

            data_points.append({
                'date': attempt.started_at.strftime('%Y-%m-%d'),
                'attempt_id': attempt.id,
                'test_name': attempt.test.title,
                'reading': float(sc.reading_band) if sc and sc.reading_band else None,
                'listening': float(sc.listening_band) if sc and sc.listening_band else None,
                'writing': float(sc.writing_band) if sc and sc.writing_band else None,
                'speaking': float(sc.speaking_band) if sc and sc.speaking_band else None,
                'overall': float(sc.overall_band) if sc and sc.overall_band else None,
            })

        return Response({
            'user': {'id': user.id, 'full_name': user.full_name},
            'period': period,
            'data_points': data_points,
        })
