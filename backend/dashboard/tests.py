from datetime import timedelta
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from inventory.models import Medicine, MedicineBatch
from returns.models import ReturnRequest
from suppliers.models import Supplier


class DashboardAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username='dash_user',
            email='dash@example.com',
            password='StrongPassword123!',
            role='STAFF',
        )
        supplier = Supplier.objects.create(
            name='Dash Supplier',
            contact_person='Dev',
            phone_number='9000000000',
            address='Chennai',
        )
        med = Medicine.objects.create(
            name='Azithromycin',
            category='Tablets',
            strength='500mg',
            manufacturer='Cipla',
            unit='Strip of 5',
        )
        today = timezone.localdate()

        # Expired with stock
        self.expired_batch = MedicineBatch.objects.create(
            medicine=med,
            supplier=supplier,
            batch_number='D-EXP',
            expiry_date=today - timedelta(days=2),
            quantity=10,
            purchase_price='10.00',
            selling_price='15.00',
        )
        # Expiring within 30 days with normal stock
        MedicineBatch.objects.create(
            medicine=med,
            supplier=supplier,
            batch_number='D-SOON',
            expiry_date=today + timedelta(days=15),
            quantity=50,
            purchase_price='10.00',
            selling_price='15.00',
        )
        # Healthy expiry, low stock (<20)
        MedicineBatch.objects.create(
            medicine=med,
            supplier=supplier,
            batch_number='D-LOW',
            expiry_date=today + timedelta(days=120),
            quantity=15,
            purchase_price='10.00',
            selling_price='15.00',
        )
        ReturnRequest.objects.create(
            batch=self.expired_batch,
            quantity=5,
            reason='Expired',
            status='PENDING',
        )

    def test_dashboard_requires_auth_and_returns_accurate_counts(self):
        self.assertEqual(self.client.get('/api/dashboard/').status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.force_authenticate(user=self.user)
        resp = self.client.get('/api/dashboard/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(resp.data['total_medicines'], 1)
        self.assertEqual(resp.data['total_batches'], 3)
        self.assertEqual(resp.data['pending_returns'], 1)
        self.assertEqual(resp.data['expired_batches'], 1)
        self.assertEqual(resp.data['expiring_soon'], 1)
        self.assertEqual(resp.data['low_stock'], 2)  # 10 and 15 are both < 20
        self.assertEqual(len(resp.data['expiring_batches']), 1)
        self.assertEqual(len(resp.data['expired_batch_details']), 1)
        self.assertEqual(len(resp.data['low_stock_batches']), 2)
