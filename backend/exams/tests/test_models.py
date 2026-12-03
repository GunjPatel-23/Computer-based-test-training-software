from django.test import TestCase
from exams.models import Test as ExamTest

class ExamModelTests(TestCase):
    def test_create_test_model(self):
        t = ExamTest.objects.create(title='Sample Test', total_time_minutes=30)
        self.assertIsNotNone(t.id)
        self.assertEqual(t.title, 'Sample Test')
        self.assertEqual(t.total_time_minutes, 30)
