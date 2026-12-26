from rest_framework import viewsets
from .models import Medicine,MedicineBatch
from .serializers import MedicineSerializer,MedicineBatchSerializer
from accounts.permissions import IsOwnerOrReadOnly


class MedicineViewSet(viewsets.ModelViewSet):

    queryset = Medicine.objects.all()

    serializer_class = MedicineSerializer

    permission_classes = [IsOwnerOrReadOnly]

class MedicineBatchViewSet(viewsets.ModelViewSet):
    queryset = MedicineBatch.objects.all()
    serializer_class = MedicineBatchSerializer
    permission_classes = [IsOwnerOrReadOnly]