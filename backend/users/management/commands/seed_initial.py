from django.core.management.base import BaseCommand
from django.conf import settings
import os

from users.models import Role
from django.contrib.auth import get_user_model

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed initial roles and create an admin user if not present'

    def handle(self, *args, **options):
        roles = ['ADMIN', 'LEARNER', 'EVALUATOR', 'PARENT']
        for r in roles:
            obj, created = Role.objects.get_or_create(name=r)
            if created:
                self.stdout.write(self.style.SUCCESS(f'Created role: {r}'))
            else:
                self.stdout.write(f'Role exists: {r}')

        # Create admin user from environment variables if not exists
        admin_email = os.getenv('DJANGO_SUPER_EMAIL', 'admin@example.com')
        admin_password = os.getenv('DJANGO_SUPER_PASSWORD', 'ChangeMe123')
        if not User.objects.filter(email=admin_email).exists():
            admin_role = Role.objects.get(name='ADMIN')
            user = User.objects.create_user(email=admin_email, password=admin_password, full_name='Administrator')
            user.role = admin_role
            user.is_staff = True
            user.is_superuser = True
            user.must_change_password = True
            user.save()
            self.stdout.write(self.style.SUCCESS(f'Created admin user: {admin_email}'))
        else:
            self.stdout.write(f'Admin user already exists: {admin_email}')

        self.stdout.write(self.style.NOTICE('Seeding complete.'))
