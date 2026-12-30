from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView
)

from .views import (
    ChangePasswordView,
    MeView,
    RegisterView,
    StaffDetailView,
    StaffListView,
)


urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),

    path('me/', MeView.as_view(), name='me'),

    path('change-password/', ChangePasswordView.as_view(), name='change_password'),

    path('staff/', StaffListView.as_view(), name='staff_list'),

    path('staff/<int:pk>/', StaffDetailView.as_view(), name='staff_detail'),

    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),

    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
