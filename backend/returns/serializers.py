
from rest_framework import serializers
from .models import ReturnRequest


class ReturnRequestSerializer(serializers.ModelSerializer):

    class Meta:
        model = ReturnRequest
        fields = '__all__'

    # Validate that return quantity is greater than zero
    def validate_quantity(self, value):

        if value <= 0:
            raise serializers.ValidationError(
                "Return quantity must be greater than zero."
            )

        return value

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

        if batch and quantity is not None:

            if quantity > batch.quantity:
                raise serializers.ValidationError({
                    'quantity': (
                        f'Only {batch.quantity} units are available '
                        'in this batch.'
                    )
                })

        return attrs
