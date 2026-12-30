
from rest_framework import serializers
from .models import Medicine, MedicineBatch


class MedicineSerializer(serializers.ModelSerializer):

    class Meta:
        model = Medicine
        fields = '__all__'

    def validate_name(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Medicine name cannot be empty."
            )
        return value.strip()

    def validate_category(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Category cannot be empty."
            )
        return value.strip()

    def validate_strength(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Strength cannot be empty."
            )
        return value.strip()

    def validate_manufacturer(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Manufacturer cannot be empty."
            )
        return value.strip()

    def validate_unit(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Unit cannot be empty."
            )
        return value.strip()



class MedicineBatchSerializer(serializers.ModelSerializer):

    class Meta:
        model = MedicineBatch
        fields = '__all__'

    def validate_batch_number(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Batch number cannot be empty."
            )
        return value.strip()

    def validate(self, attrs):

        purchase_price = attrs.get(
            'purchase_price',
            getattr(self.instance, 'purchase_price', None)
        )

        selling_price = attrs.get(
            'selling_price',
            getattr(self.instance, 'selling_price', None)
        )

        if purchase_price is not None and purchase_price < 0:
            raise serializers.ValidationError({
                'purchase_price':
                'Purchase price cannot be negative.'
            })

        if selling_price is not None and selling_price < 0:
            raise serializers.ValidationError({
                'selling_price':
                'Selling price cannot be negative.'
            })

        if (
            purchase_price is not None
            and selling_price is not None
            and selling_price < purchase_price
        ):
            raise serializers.ValidationError({
                'selling_price':
                'Selling price cannot be less than purchase price.'
            })

        return attrs
