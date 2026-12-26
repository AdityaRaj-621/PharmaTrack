from rest_framework import viewsets
from .models import Supplier
from .serializers import SupplierSerializer
from accounts.permissions import IsOwnerOrReadOnly


class SupplierViewSet(viewsets.ModelViewSet):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer
    permission_classes = [IsOwnerOrReadOnly]