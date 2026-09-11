from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model

from .models import Test, Section, Passage, Question, WritingSubmission, WritingEvaluation, ListeningAudio
from .serializers import (
    TestSerializer, SectionSerializer, PassageSerializer, QuestionSerializer,
    WritingSubmissionSerializer, WritingEvaluationSerializer, ListeningAudioSerializer
)
from users.permissions import IsAdmin, IsEvaluator

User = get_user_model()


class TestViewSet(viewsets.ModelViewSet):
    queryset = Test.objects.all().order_by('-created_at')
    serializer_class = TestSerializer

    def get_permissions(self):
        # Admins can create/update/delete tests; authenticated users can list/retrieve
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), IsAdmin()]

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def submit(self, request, pk=None):
        """Submit a completed test for the current user: compute a simple band score and persist it.

        This is a best-effort placeholder: it aggregates correct boolean flags on UserResponse
        and maps them to a simple band (0.0-9.0) for listening/reading. Writing score remains 0.0
        until evaluator fills it.
        """
        test = self.get_object()
        user = request.user

        # gather all responses for this user and this test
        responses = user.responses.filter(question__section__test=test)
        total_q = responses.count()
        correct = responses.filter(is_correct=True).count()

        listening_score = 0.0
        reading_score = 0.0
        overall = 0.0

        if total_q > 0:
            pct = correct / total_q
            # map percent correct to a 0-9 band roughly
            band = round(min(9.0, pct * 9.0), 1)
            listening_score = band
            reading_score = band
            overall = round((listening_score + reading_score) / 2.0, 1)

        from .models import BandScore
        bs = BandScore.objects.create(user=user, test=test, listening=listening_score, reading=reading_score, writing=0.0, overall=overall)
        serializer = None
        from .serializers import BandScoreSerializer
        serializer = BandScoreSerializer(bs)
        return Response(serializer.data)


class SectionViewSet(viewsets.ModelViewSet):
    queryset = Section.objects.all()
    serializer_class = SectionSerializer


class PassageViewSet(viewsets.ModelViewSet):
    queryset = Passage.objects.all()
    serializer_class = PassageSerializer


class QuestionViewSet(viewsets.ModelViewSet):
    queryset = Question.objects.all()
    serializer_class = QuestionSerializer


class WritingSubmissionViewSet(viewsets.ModelViewSet):
    queryset = WritingSubmission.objects.all()
    serializer_class = WritingSubmissionSerializer

    def get_permissions(self):
        # learners can create and update their own drafts; admins can list/manage
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated()]

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated, IsAdmin])
    def assign_evaluator(self, request, pk=None):
        submission = self.get_object()
        evaluator_id = request.data.get('evaluator_id')
        if not evaluator_id:
            return Response({'detail': 'evaluator_id required'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            evaluator = User.objects.get(pk=evaluator_id)
        except User.DoesNotExist:
            return Response({'detail': 'Evaluator not found'}, status=status.HTTP_404_NOT_FOUND)
        submission.evaluator_assigned = evaluator
        submission.save()
        return Response({'status': 'evaluator assigned'})


class WritingEvaluationViewSet(viewsets.ModelViewSet):
    queryset = WritingEvaluation.objects.all()
    serializer_class = WritingEvaluationSerializer

    def get_permissions(self):
        # only evaluators and admins can manage evaluations
        if self.request.user and getattr(self.request.user, 'role', None) and self.request.user.role.name == 'EVALUATOR':
            return [permissions.IsAuthenticated(), IsEvaluator()]
        return [permissions.IsAuthenticated(), IsAdmin()]


class ListeningAudioViewSet(viewsets.ModelViewSet):
    queryset = ListeningAudio.objects.all()
    serializer_class = ListeningAudioSerializer

    def get_permissions(self):
        # only admins can upload audio, authenticated can list
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), IsAdmin()]


class UserResponseViewSet(viewsets.ModelViewSet):
    from .models import UserResponse
    queryset = UserResponse.objects.all()
    serializer_class = None

    def get_serializer_class(self):
        from .serializers import UserResponseSerializer
        return UserResponseSerializer

    def get_permissions(self):
        # learners may create/update their own responses; authenticated users can list
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class HighlightViewSet(viewsets.ModelViewSet):
    from .models import Highlight
    queryset = Highlight.objects.all()
    serializer_class = None

    def get_serializer_class(self):
        from .serializers import HighlightSerializer
        return HighlightSerializer

    def get_permissions(self):
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    def get_queryset(self):
        qs = Highlight.objects.all()
        passage_id = self.request.query_params.get('passage')
        if passage_id:
            qs = qs.filter(passage_id=passage_id)
        return qs


class BandScoreViewSet(viewsets.ModelViewSet):
    from .models import BandScore
    queryset = BandScore.objects.all()
    serializer_class = None

    def get_serializer_class(self):
        from .serializers import BandScoreSerializer
        return BandScoreSerializer

    def get_permissions(self):
        # admins and authenticated users can view
        return [permissions.IsAuthenticated()]
