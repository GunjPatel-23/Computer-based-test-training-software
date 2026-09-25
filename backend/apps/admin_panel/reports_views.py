"""
Admin reports and analytics views.
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.users.permissions import IsAdmin
from apps.users.models import User, AuditLog
from apps.core.models import UserAttempt
from apps.tests.models import Test
from apps.scoring.models import Scorecard
from django.db.models import Avg, Count
from django.utils import timezone
from datetime import timedelta
from .export_utils import export_user_activity_report, export_test_performance_report, export_audit_logs


class ReportsViewSet(viewsets.ViewSet):
    """
    ViewSet for admin reports and analytics.
    """
    permission_classes = [IsAdmin]
    
    @action(detail=False, methods=['get'])
    def overview(self, request):
        """Get system overview statistics."""
        total_users = User.objects.count()
        active_tests = Test.objects.filter(is_active=True).count()
        total_attempts = UserAttempt.objects.count()
        pending_evaluations = UserAttempt.objects.filter(
            test__test_type='WRITING',
            status='SUBMITTED'
        ).count()
        
        users_by_role = User.objects.values('role').annotate(count=Count('id'))
        
        return Response({
            'users': {
                'total': total_users,
                'by_role': {item['role']: item['count'] for item in users_by_role}
            },
            'tests': {
                'active': active_tests,
                'total': Test.objects.count()
            },
            'attempts': {
                'total': total_attempts,
                'completed': UserAttempt.objects.filter(status='EVALUATED').count(),
                'in_progress': UserAttempt.objects.filter(status='IN_PROGRESS').count()
            },
            'evaluations': {
                'pending': pending_evaluations
            }
        })
    
    @action(detail=False, methods=['get'])
    def user_activity(self, request):
        """Get user activity report."""
        days = int(request.query_params.get('days', 30))
        start_date = timezone.now() - timedelta(days=days)
        
        # Daily activity aggregation
        activity = []
        for i in range(days):
            date = start_date + timedelta(days=i)
            next_date = date + timedelta(days=1)
            
            total_users = User.objects.filter(created_at__lt=next_date).count()
            active_users = UserAttempt.objects.filter(
                started_at__gte=date,
                started_at__lt=next_date
            ).values('user').distinct().count()
            new_users = User.objects.filter(
                created_at__gte=date,
                created_at__lt=next_date
            ).count()
            tests_taken = UserAttempt.objects.filter(
                started_at__gte=date,
                started_at__lt=next_date
            ).count()
            
            activity.append({
                'date': date.strftime('%Y-%m-%d'),
                'total_users': total_users,
                'active_users': active_users,
                'new_users': new_users,
                'tests_taken': tests_taken
            })
        
        # Check if export requested
        if request.query_params.get('export') == 'csv':
            return export_user_activity_report(activity)
        
        return Response(activity)
    
    @action(detail=False, methods=['get'])
    def test_performance(self, request):
        """Get test performance statistics."""
        tests = Test.objects.all()
        test_stats = []

        for test in tests:
            attempts = UserAttempt.objects.filter(test=test)
            scorecards = Scorecard.objects.filter(attempt__test=test)

            test_stats.append({
                'test_id': test.id,
                'test_title': test.title,
                'total_attempts': attempts.count(),
                'completed_attempts': attempts.filter(status='EVALUATED').count(),
                'average_band': scorecards.filter(
                    overall_band__isnull=False
                ).aggregate(avg=Avg('overall_band'))['avg']
            })

        return Response({
            'tests': test_stats
        })

    @action(detail=False, methods=['get'])
    def attempts_list(self, request):
        """List recent attempts with results for admin view."""
        limit = int(request.query_params.get('limit', 200))
        status = request.query_params.get('status')

        attempts = UserAttempt.objects.select_related(
            'user', 'test', 'scorecard'
        ).order_by('-started_at')

        if status:
            attempts = attempts.filter(status=status.upper())

        if limit:
            attempts = attempts[:limit]

        data = []
        for attempt in attempts:
            scorecard = None
            try:
                scorecard = attempt.scorecard
            except Scorecard.DoesNotExist:
                pass

            data.append({
                'attempt_id': attempt.id,
                'user_id': attempt.user.id,
                'user_name': attempt.user.full_name,
                'user_email': attempt.user.email,
                'test_title': attempt.test.title,
                'status': attempt.status,
                'selected_modules': attempt.selected_modules or [],
                'started_at': attempt.started_at,
                'submitted_at': attempt.submitted_at,
                'overall_band': float(scorecard.overall_band) if scorecard and scorecard.overall_band else None,
                'reading_band': float(scorecard.reading_band) if scorecard and scorecard.reading_band else None,
                'listening_band': float(scorecard.listening_band) if scorecard and scorecard.listening_band else None,
                'writing_band': float(scorecard.writing_band) if scorecard and scorecard.writing_band else None,
                'speaking_band': float(scorecard.speaking_band) if scorecard and scorecard.speaking_band else None,
            })

        return Response(data)

    @action(detail=False, methods=['get'])
    def user_profile(self, request):
        """
        Return a user's test attempt history + stats.
        ?user_id=<id>&limit=20
        """
        from apps.writing.user_profile_views import _build_attempt_entry
        user_id = request.query_params.get('user_id')
        limit = int(request.query_params.get('limit', 20))  # Default to 20 recent attempts
        
        if not user_id:
            return Response({'error': 'user_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            user = User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        attempts = (
            UserAttempt.objects
            .filter(user=user)
            .select_related('test', 'scorecard')
            .order_by('-started_at')
            [:limit]  # Limit to recent attempts only
        )

        attempt_list = [_build_attempt_entry(a) for a in attempts]

        scores_with_band = [
            a['scorecard']['overall_band']
            for a in attempt_list
            if a['scorecard'] and a['scorecard']['overall_band'] is not None
        ]
        stats_data = {
            'total_attempts': UserAttempt.objects.filter(user=user).count(),  # Get total count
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
            'stats': stats_data,
        })

    @action(detail=False, methods=['get'])
    def user_progress(self, request):
        """
        Return time-series band scores for a user.
        ?user_id=<id>&period=week|month|year|today|custom&start=<date>&end=<date>
        """
        from apps.writing.user_profile_views import _get_period_start
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({'error': 'user_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            user = User.objects.get(pk=user_id)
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

    @action(detail=False, methods=['get'])
    def users_list(self, request):
        """
        List all users for admin. ?role=LEARNER&search=name
        """
        qs = User.objects.all().order_by('full_name')
        role = request.query_params.get('role')
        if role:
            qs = qs.filter(role=role.upper())
        search = request.query_params.get('search', '').strip()
        if search:
            from django.db.models import Q
            qs = qs.filter(Q(full_name__icontains=search) | Q(email__icontains=search))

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


class AuditLogView(APIView):
    """View audit logs."""
    permission_classes = [IsAdmin]
    
    def get(self, request):
        """Get audit logs with filtering."""
        logs = AuditLog.objects.all().select_related('user').order_by('-created_at')
        
        # Filter by user
        user_id = request.query_params.get('user_id')
        if user_id:
            logs = logs.filter(user_id=user_id)
        
        # Filter by action
        action = request.query_params.get('action')
        if action:
            logs = logs.filter(action=action)
        
        # Filter by date range
        start_date = request.query_params.get('start_date')
        if start_date:
            logs = logs.filter(created_at__gte=start_date)
        
        end_date = request.query_params.get('end_date')
        if end_date:
            logs = logs.filter(created_at__lte=end_date)
        
        # Pagination
        page = int(request.query_params.get('page', 1))
        page_size = int(request.query_params.get('page_size', 50))
        start = (page - 1) * page_size
        end = start + page_size
        
        total = logs.count()
        logs = logs[start:end]
        
        return Response({
            'total': total,
            'page': page,
            'page_size': page_size,
            'logs': [{
                'id': log.id,
                'user': log.user.full_name if log.user else None,
                'action': log.action,
                'entity_type': log.entity_type,
                'entity_id': log.entity_id,
                'details': log.details,
                'ip_address': log.ip_address,
                'created_at': log.created_at
            } for log in logs]
        })
