from rest_framework.routers import DefaultRouter
from .views import MedicineViewSet,MedicineBatchViewSet
router = DefaultRouter()

router.register('medicines', MedicineViewSet)
router.register('batches', MedicineBatchViewSet)

urlpatterns = router.urls