from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model


class Command(BaseCommand):
    help = 'Create a superuser if one does not exist (for local development)'

    def add_arguments(self, parser):
        parser.add_argument('--email', type=str, default='admin@example.com')
        parser.add_argument('--password', type=str, default='AdminPass123!')

    def handle(self, *args, **options):
        User = get_user_model()
        email = options['email']
        password = options['password']

        if User.objects.filter(email=email).exists():
            self.stdout.write(self.style.NOTICE('Superuser already exists: %s' % email))
            return

        User.objects.create_superuser(email=email, password=password)
        self.stdout.write(self.style.SUCCESS('Created superuser: %s' % email))
