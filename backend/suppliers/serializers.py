
from rest_framework import serializers
from .models import Supplier


class SupplierSerializer(serializers.ModelSerializer):

    class Meta:
        model = Supplier
        fields = '__all__'

    def validate_name(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Supplier name cannot be empty."
            )
        return value.strip()

    def validate_contact_person(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Contact person cannot be empty."
            )
        return value.strip()

    def validate_phone_number(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Phone number cannot be empty."
            )
        return value.strip()

    def validate_address(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Supplier address cannot be empty."
            )
        return value.strip()
