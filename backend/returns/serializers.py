from rest_framework import serializers
from .models import ReturnRequest


class ReturnRequestSerializer(serializers.ModelSerializer):

    class Meta:
        model = ReturnRequest
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']

    # Validate that return quantity is greater than zero
    def validate_quantity(self, value):

        if value <= 0:
            raise serializers.ValidationError(
                "Return quantity must be greater than zero."
            )

        return value

    # Validate that return reason is not blank
    def validate_reason(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Return reason cannot be empty."
            )
        return value.strip()

    # Validate that return quantity does not exceed available stock
    def validate(self, attrs):

        batch = attrs.get(
            'batch',
            getattr(self.instance, 'batch', None)
        )

        quantity = attrs.get(
            'quantity',
            getattr(self.instance, 'quantity', None)
        )

        new_status = attrs.get(
            'status',
            getattr(self.instance, 'status', 'PENDING')
        )

        should_check_stock = (
            self.instance is None
            or 'batch' in attrs
            or 'quantity' in attrs
            or new_status in ('APPROVED', 'COMPLETED')
        )

        if should_check_stock and batch and quantity is not None:

            if quantity > batch.quantity:
                raise serializers.ValidationError({
                    'quantity': (
                        f'Only {batch.quantity} units are available '
                        'in this batch.'
                    )
                })

        return attrs
