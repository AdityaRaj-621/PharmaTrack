
from rest_framework import viewsets
from django.db import transaction
from rest_framework.exceptions import ValidationError

from .models import ReturnRequest
from inventory.models import MedicineBatch
from .serializers import ReturnRequestSerializer
from accounts.permissions import IsOwnerOrStaffForReturns


class ReturnRequestViewSet(viewsets.ModelViewSet):

    queryset = ReturnRequest.objects.all()
    serializer_class = ReturnRequestSerializer
    permission_classes = [IsOwnerOrStaffForReturns]

    # Automatically set every new return request to PENDING
    def perform_create(self, serializer):
        serializer.save(status='PENDING')

    # Deduct stock only when an approved request becomes COMPLETED
    def perform_update(self, serializer):

        with transaction.atomic():

            # Lock and fetch the latest return request
            return_request = ReturnRequest.objects.select_for_update().get(
                pk=serializer.instance.pk
            )

            old_status = return_request.status

            new_status = serializer.validated_data.get(
                'status',
                old_status
            )

            # Completed returns cannot be reopened or have stock details changed
            if old_status == 'COMPLETED':

                if (
                    new_status != 'COMPLETED'
                    or 'batch' in serializer.validated_data
                    or 'quantity' in serializer.validated_data
                ):
                    raise ValidationError(
                        "Completed returns cannot be reopened "
                        "or have their batch or quantity changed."
                    )

            # Check whether the request is becoming COMPLETED
            if new_status == 'COMPLETED' and old_status != 'COMPLETED':

                # Only approved requests can be completed
                if old_status != 'APPROVED':
                    raise ValidationError(
                        "Only approved return requests can be completed."
                    )

                # Get the effective batch
                batch_id = serializer.validated_data.get(
                    'batch',
                    return_request.batch
                ).pk

                # Get the effective return quantity
                quantity = serializer.validated_data.get(
                    'quantity',
                    return_request.quantity
                )

                # Lock the medicine batch
                batch = MedicineBatch.objects.select_for_update().get(
                    pk=batch_id
                )

                # Check available stock before deduction
                if quantity > batch.quantity:
                    raise ValidationError(
                        "Insufficient stock to complete this return."
                    )

                # Deduct returned quantity from available stock
                batch.quantity -= quantity
                batch.save(update_fields=['quantity'])

            # Save using the latest locked return request
            serializer.instance = return_request
            serializer.save()
