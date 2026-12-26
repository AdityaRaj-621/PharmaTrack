
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from inventory.models import Medicine, MedicineBatch
from returns.models import ReturnRequest

from django.utils import timezone
from datetime import timedelta


class DashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # Total medicines
        total_medicines = Medicine.objects.count()

        # Total batches
        total_batches = MedicineBatch.objects.count()

        # Pending return requests
        pending_returns = ReturnRequest.objects.filter(
            status='PENDING'
        ).count()

        # Current date
        today = timezone.localdate()

        # Expired batches count
        expired_batches = MedicineBatch.objects.filter(
            expiry_date__lt=today,
            quantity__gt=0
        ).count()

        # Expiring within the next 30 days
        expiring_soon = MedicineBatch.objects.filter(
            expiry_date__gte=today,
            expiry_date__lte=today + timedelta(days=30),
            quantity__gt=0
        ).count()

        # Expiring batch details
        expiring_batches = MedicineBatch.objects.filter(
            expiry_date__gte=today,
            expiry_date__lte=today + timedelta(days=30),
            quantity__gt=0
        ).values(
            'id',
            'batch_number',
            'expiry_date',
            'quantity',
            'medicine__name'
        )

        # Expired batch details
        expired_batch_details = MedicineBatch.objects.filter(
            expiry_date__lt=today,
            quantity__gt=0
        ).values(
            'id',
            'batch_number',
            'expiry_date',
            'quantity',
            'medicine__name'
        )

        # Low-stock batches count
        low_stock = MedicineBatch.objects.filter(
            quantity__gt=0,
            quantity__lt=20
        ).count()

        # Low-stock batch details
        low_stock_batches = MedicineBatch.objects.filter(
            quantity__gt=0,
            quantity__lt=20
        ).values(
            'id',
            'batch_number',
            'quantity',
            'medicine__name'
        )

        return Response({
            'total_medicines': total_medicines,
            'total_batches': total_batches,
            'pending_returns': pending_returns,
            'expired_batches': expired_batches,
            'expiring_soon': expiring_soon,
            'low_stock': low_stock,
            'expiring_batches': list(expiring_batches),
            'low_stock_batches': list(low_stock_batches),
            'expired_batch_details': list(expired_batch_details)
        })
