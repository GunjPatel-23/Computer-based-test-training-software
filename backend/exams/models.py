from django.db import models
from django.conf import settings


class Test(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='created_tests')
    created_at = models.DateTimeField(auto_now_add=True)
    total_time_minutes = models.IntegerField(default=120)

    def __str__(self):
        return self.title


class Section(models.Model):
    test = models.ForeignKey(Test, on_delete=models.CASCADE, related_name='sections')
    title = models.CharField(max_length=128)
    order = models.IntegerField(default=0)
    time_limit_minutes = models.IntegerField(null=True, blank=True)

    class Meta:
        ordering = ('order',)


class Passage(models.Model):
    section = models.ForeignKey(Section, on_delete=models.CASCADE, related_name='passages')
    title = models.CharField(max_length=255, blank=True)
    content = models.TextField()
    order = models.IntegerField(default=0)

    class Meta:
        ordering = ('order',)


QUESTION_TYPES = [
    ('MCQ', 'Multiple Choice'),
    ('TFNG', 'True/False/Not Given'),
    ('YNNG', 'Yes/No/Not Given'),
    ('MATCH_HEADING', 'Matching Headings'),
    ('MATCH_FOLLOW', 'Matching The Following'),
    ('COMPLETION', 'Completion'),
    ('SHORT_ANSWER', 'Short Answer'),
    ('MAP_LABEL', 'Map/Diagram Label'),
]


class Question(models.Model):
    section = models.ForeignKey(Section, on_delete=models.CASCADE, related_name='questions')
    passage = models.ForeignKey(Passage, on_delete=models.CASCADE, related_name='questions', null=True, blank=True)
    text = models.TextField()
    order = models.IntegerField(default=0)
    question_type = models.CharField(max_length=32, choices=QUESTION_TYPES)
    extra = models.JSONField(default=dict, blank=True)  # for schema: word limits, options for drag-drop
    max_words = models.IntegerField(null=True, blank=True)

    class Meta:
        ordering = ('order',)


class Option(models.Model):
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='options')
    text = models.TextField()
    is_correct = models.BooleanField(default=False)
    order = models.IntegerField(default=0)

    class Meta:
        ordering = ('order',)


class UserResponse(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='responses')
    question = models.ForeignKey(Question, on_delete=models.CASCADE)
    answer = models.TextField(blank=True)
    selected_option = models.ForeignKey(Option, on_delete=models.SET_NULL, null=True, blank=True)
    submitted_at = models.DateTimeField(auto_now=True)
    is_correct = models.BooleanField(null=True)


class WritingSubmission(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='writing_submissions')
    test = models.ForeignKey(Test, on_delete=models.CASCADE)
    task = models.IntegerField(choices=[(1,'Task 1'),(2,'Task 2')])
    content = models.TextField()
    word_count = models.IntegerField(default=0)
    saved_at = models.DateTimeField(auto_now=True)
    submitted = models.BooleanField(default=False)
    evaluator_assigned = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_writings')


class WritingEvaluation(models.Model):
    submission = models.OneToOneField(WritingSubmission, on_delete=models.CASCADE, related_name='evaluation')
    evaluator = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='evaluations')
    grammar_marks = models.DecimalField(max_digits=4, decimal_places=2, null=True)
    vocabulary_marks = models.DecimalField(max_digits=4, decimal_places=2, null=True)
    coherence_marks = models.DecimalField(max_digits=4, decimal_places=2, null=True)
    task_achievement_marks = models.DecimalField(max_digits=4, decimal_places=2, null=True)
    comments = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def final_band(self):
        fields = [self.grammar_marks, self.vocabulary_marks, self.coherence_marks, self.task_achievement_marks]
        vals = [v for v in fields if v is not None]
        if not vals:
            return None
        return sum(vals) / len(vals)


class Highlight(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    passage = models.ForeignKey(Passage, on_delete=models.CASCADE)
    start_index = models.IntegerField()
    end_index = models.IntegerField()
    meta = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)


class ListeningAudio(models.Model):
    section = models.ForeignKey(Section, on_delete=models.CASCADE, related_name='audios')
    file = models.FileField(upload_to='audios/')
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Audio for {self.section.title} ({self.id})'


class BandScore(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bands')
    test = models.ForeignKey(Test, on_delete=models.CASCADE)
    listening = models.DecimalField(max_digits=3, decimal_places=1)
    reading = models.DecimalField(max_digits=3, decimal_places=1)
    writing = models.DecimalField(max_digits=3, decimal_places=1)
    overall = models.DecimalField(max_digits=3, decimal_places=1)
    created_at = models.DateTimeField(auto_now_add=True)
