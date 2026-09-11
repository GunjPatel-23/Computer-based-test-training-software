from rest_framework import serializers
from .models import Test, Section, Passage, Question, Option, WritingSubmission, WritingEvaluation, ListeningAudio, UserResponse, Highlight, BandScore


class OptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Option
        fields = ('id', 'text', 'is_correct', 'order')


class QuestionSerializer(serializers.ModelSerializer):
    options = OptionSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ('id', 'section', 'passage', 'text', 'order', 'question_type', 'extra', 'max_words', 'options')


class PassageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Passage
        fields = ('id', 'section', 'title', 'content', 'order')


class SectionSerializer(serializers.ModelSerializer):
    passages = PassageSerializer(many=True, read_only=True)
    questions = QuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Section
        fields = ('id', 'test', 'title', 'order', 'time_limit_minutes', 'passages', 'questions')


class TestSerializer(serializers.ModelSerializer):
    sections = SectionSerializer(many=True, read_only=True)

    class Meta:
        model = Test
        fields = ('id', 'title', 'description', 'created_by', 'created_at', 'total_time_minutes', 'sections')


class WritingSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = WritingSubmission
        fields = ('id', 'user', 'test', 'task', 'content', 'word_count', 'saved_at', 'submitted', 'evaluator_assigned')


class WritingEvaluationSerializer(serializers.ModelSerializer):
    final_band = serializers.DecimalField(max_digits=4, decimal_places=2, read_only=True)

    class Meta:
        model = WritingEvaluation
        fields = ('id', 'submission', 'evaluator', 'grammar_marks', 'vocabulary_marks', 'coherence_marks', 'task_achievement_marks', 'comments', 'created_at', 'final_band')


class ListeningAudioSerializer(serializers.ModelSerializer):
    class Meta:
        model = ListeningAudio
        fields = ('id', 'section', 'file', 'uploaded_by', 'uploaded_at')


class UserResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserResponse
        fields = ('id', 'user', 'question', 'answer', 'selected_option', 'submitted_at', 'is_correct')


class HighlightSerializer(serializers.ModelSerializer):
    class Meta:
        model = Highlight
        fields = ('id', 'user', 'passage', 'start_index', 'end_index', 'meta', 'created_at')


class BandScoreSerializer(serializers.ModelSerializer):
    class Meta:
        model = BandScore
        fields = ('id', 'user', 'test', 'listening', 'reading', 'writing', 'overall', 'created_at')
