from django.contrib import admin
from .models import Test, Section, Passage, Question, Option, UserResponse, WritingSubmission, WritingEvaluation, Highlight, BandScore, ListeningAudio


@admin.register(Test)
class TestAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'total_time_minutes', 'created_at')


@admin.register(Section)
class SectionAdmin(admin.ModelAdmin):
    list_display = ('id', 'test', 'title', 'order')


@admin.register(Passage)
class PassageAdmin(admin.ModelAdmin):
    list_display = ('id', 'section', 'title')


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ('id', 'section', 'question_type', 'order')


@admin.register(Option)
class OptionAdmin(admin.ModelAdmin):
    list_display = ('id', 'question', 'is_correct')


@admin.register(UserResponse)
class UserResponseAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'question', 'submitted_at')


@admin.register(WritingSubmission)
class WritingSubmissionAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'test', 'task', 'saved_at')


@admin.register(WritingEvaluation)
class WritingEvaluationAdmin(admin.ModelAdmin):
    list_display = ('id', 'submission', 'evaluator', 'created_at')


@admin.register(Highlight)
class HighlightAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'passage', 'created_at')


@admin.register(ListeningAudio)
class ListeningAudioAdmin(admin.ModelAdmin):
    list_display = ('id', 'section', 'file', 'uploaded_at')


@admin.register(BandScore)
class BandScoreAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'test', 'overall')


# Audio files are represented by ListeningAudio in models
