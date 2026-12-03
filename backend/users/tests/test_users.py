from django.test import TestCase
from django.contrib.auth import get_user_model

from users.models import Role

User = get_user_model()


class UserModelTests(TestCase):
    def test_create_user(self):
        # create a role object first since User.role is a FK
        r = Role.objects.create(name='learner')
        u = User.objects.create_user(email='test.user@example.com', password='pass1234', role=r)
        self.assertIsNotNone(u.id)
        self.assertEqual(u.email, 'test.user@example.com')
        self.assertTrue(u.check_password('pass1234'))

    def test_superuser(self):
        su = User.objects.create_superuser(email='admin@example.com', password='adminpass')
        self.assertTrue(su.is_superuser)
        self.assertTrue(su.is_staff)
