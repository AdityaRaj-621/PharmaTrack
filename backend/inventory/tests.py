from datetime import timedelta
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from returns.models import ReturnRequest
from suppliers.models import Supplier
from .models import Medicine, MedicineBatch


class InventoryAPITests(APITestCase):

    def setUp(self):
        self.owner = User.objects.create_user(
            username='owner_inv',
            email='owner_inv@example.com',
            password='StrongPassword123!',
            role='OWNER',
        )
        self.staff = User.objects.create_user(
            username='staff_inv',
            email='staff_inv@example.com',
            password='StrongPassword123!',
            role='STAFF',
        )
        self.supplier = Supplier.objects.create(
            name='Apex Pharma',
            contact_person='Raj',
            phone_number='9876543210',
            address='Mumbai',
        )
        self.medicine = Medicine.objects.create(
            name='Paracetamol',
            category='Tablets',
            strength='500mg',
            manufacturer='Cipla',
            unit='Strip of 10',
        )
        self.batch = MedicineBatch.objects.create(
            medicine=self.medicine,
            supplier=self.supplier,
            batch_number='B-100',
            expiry_date=timezone.localdate() + timedelta(days=120),
            quantity=50,
            purchase_price='10.00',
            selling_price='15.00',
        )

    def test_staff_read_only_for_medicines_and_batches(self):
        self.client.force_authenticate(user=self.staff)
        self.assertEqual(self.client.get('/api/medicines/').status_code, status.HTTP_200_OK)
        self.assertEqual(self.client.get('/api/batches/').status_code, status.HTTP_200_OK)

        create_med = self.client.post(
            '/api/medicines/',
            {
                'name': 'Ibuprofen',
                'category': 'Tablets',
                'strength': '400mg',
                'manufacturer': 'Sun',
                'unit': 'Strip of 10',
            },
            format='json',
        )
        self.assertEqual(create_med.status_code, status.HTTP_403_FORBIDDEN)

        create_batch = self.client.post(
            '/api/batches/',
            {
                'medicine': self.medicine.pk,
                'supplier': self.supplier.pk,
                'batch_number': 'B-101',
                'expiry_date': str(timezone.localdate() + timedelta(days=90)),
                'quantity': 10,
                'purchase_price': '5.00',
                'selling_price': '8.00',
            },
            format='json',
        )
        self.assertEqual(create_batch.status_code, status.HTTP_403_FORBIDDEN)

    def test_batch_price_validation(self):
        self.client.force_authenticate(user=self.owner)
        negative_price = self.client.post(
            '/api/batches/',
            {
                'medicine': self.medicine.pk,
                'supplier': self.supplier.pk,
                'batch_number': 'B-NEG',
                'expiry_date': str(timezone.localdate() + timedelta(days=90)),
                'quantity': 10,
                'purchase_price': '-5.00',
                'selling_price': '8.00',
            },
            format='json',
        )
        self.assertEqual(negative_price.status_code, status.HTTP_400_BAD_REQUEST)

        low_sell = self.client.post(
            '/api/batches/',
            {
                'medicine': self.medicine.pk,
                'supplier': self.supplier.pk,
                'batch_number': 'B-LOW',
                'expiry_date': str(timezone.localdate() + timedelta(days=90)),
                'quantity': 10,
                'purchase_price': '20.00',
                'selling_price': '15.00',
            },
            format='json',
        )
        self.assertEqual(low_sell.status_code, status.HTTP_400_BAD_REQUEST)

    def test_protected_delete_returns_400(self):
        ReturnRequest.objects.create(
            batch=self.batch,
            quantity=5,
            reason='Damaged strip',
        )
        self.client.force_authenticate(user=self.owner)

        del_batch = self.client.delete(f'/api/batches/{self.batch.pk}/')
        self.assertEqual(del_batch.status_code, status.HTTP_400_BAD_REQUEST)

        del_med = self.client.delete(f'/api/medicines/{self.medicine.pk}/')
        self.assertEqual(del_med.status_code, status.HTTP_400_BAD_REQUEST)
