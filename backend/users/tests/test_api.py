from django.test import TestCase
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from users.models import Role
from exams.models import Test as ExamTest

User = get_user_model()

class UserAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.role = Role.objects.create(name='learner')
        self.user = User.objects.create_user(email='api.user@example.com', password='apipass123', role=self.role)

    def test_token_obtain(self):
        res = self.client.post('/api/auth/token/', {'email': 'api.user@example.com', 'password': 'apipass123'}, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertIn('access', res.data)
        self.assertIn('refresh', res.data)
        self.assertEqual(res.data.get('email'), 'api.user@example.com')

    def test_tests_list_requires_auth(self):
        # create a sample test
        ExamTest.objects.create(title='Public Test', total_time_minutes=20)
        res = self.client.get('/api/tests/')
        self.assertEqual(res.status_code, 401)

    def test_tests_list_with_auth(self):
        # obtain token
        res = self.client.post('/api/auth/token/', {'email': 'api.user@example.com', 'password': 'apipass123'}, format='json')
        token = res.data['access']
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + token)
        ExamTest.objects.create(title='Private Test', total_time_minutes=25)
        res = self.client.get('/api/tests/')
        self.assertEqual(res.status_code, 200)
        self.assertTrue(len(res.data) >= 1)
