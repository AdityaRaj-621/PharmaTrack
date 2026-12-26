from django.contrib.auth.models import AbstractUser
from django.db import models

# AbstractUser
# We inherit Django's existing user functionality instead of building authentication from scratch.
class User(AbstractUser):

    ROLE_CHOICES = (
        ('OWNER', 'Owner'),
        ('STAFF', 'Staff'),
    )

    role = models.CharField(
        max_length=10,
        choices=ROLE_CHOICES,
        default='STAFF'
    )