from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User
from .permissions import IsOwner
from .serializers import (
    ChangePasswordSerializer,
    RegisterSerializer,
    StaffUpdateSerializer,
    UserSerializer,
)


class RegisterView(generics.CreateAPIView):

    serializer_class = RegisterSerializer

    # Only OWNER can register new STAFF users
    permission_classes = [IsOwner]


class MeView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class StaffListView(generics.ListAPIView):

    serializer_class = UserSerializer
    permission_classes = [IsOwner]

    def get_queryset(self):
        return User.objects.all().order_by('-date_joined', 'username')


class StaffDetailView(generics.RetrieveUpdateAPIView):

    queryset = User.objects.all()
    serializer_class = StaffUpdateSerializer
    permission_classes = [IsOwner]

    def perform_update(self, serializer):
        target_user = serializer.instance
        new_is_active = serializer.validated_data.get('is_active', target_user.is_active)

        if target_user.role == 'OWNER' and not new_is_active:
            raise ValidationError({'is_active': 'Owner accounts cannot be deactivated here.'})

        if target_user.pk == self.request.user.pk and not new_is_active:
            raise ValidationError({'is_active': 'You cannot deactivate your own account.'})

        if 'email' in serializer.validated_data:
            email = serializer.validated_data['email'].strip().lower()
            if email and User.objects.filter(email__iexact=email).exclude(pk=target_user.pk).exists():
                raise ValidationError({'email': 'A user with this email already exists.'})
            serializer.save(email=email)
            return

        serializer.save()


class ChangePasswordView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data,
            context={'request': request},
        )
        serializer.is_valid(raise_exception=True)

        user = request.user
        user.set_password(serializer.validated_data['new_password'])
        user.save(update_fields=['password'])

        return Response(
            {'detail': 'Password updated successfully.'},
            status=status.HTTP_200_OK,
        )
