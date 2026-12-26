
from rest_framework import generics

from .serializers import RegisterSerializer
from .permissions import IsOwner


class RegisterView(generics.CreateAPIView):

    serializer_class = RegisterSerializer

    # Only OWNER can register new users
    permission_classes = [IsOwner]
