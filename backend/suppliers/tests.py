from datetime import timedelta
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from inventory.models import Medicine, MedicineBatch
from .models import Supplier


class SuppliersAPITests(APITestCase):

    def setUp(self):
        self.owner = User.objects.create_user(
            username='owner_sup',
            email='owner_sup@example.com',
            password='StrongPassword123!',
            role='OWNER',
        )
        self.staff = User.objects.create_user(
            username='staff_sup',
            email='staff_sup@example.com',
            password='StrongPassword123!',
            role='STAFF',
        )
        self.supplier = Supplier.objects.create(
            name='MedCore',
            contact_person='Asha',
            phone_number='9876500000',
            email='medcore@example.com',
            address='Kochi',
        )

    def test_staff_read_only_for_suppliers(self):
        self.client.force_authenticate(user=self.staff)
        self.assertEqual(self.client.get('/api/suppliers/').status_code, status.HTTP_200_OK)
        self.assertEqual(
            self.client.post(
                '/api/suppliers/',
                {
                    'name': 'New Co',
                    'contact_person': 'Bob',
                    'phone_number': '1234567890',
                    'address': 'Delhi',
                },
                format='json',
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_delete_linked_supplier_returns_400(self):
        med = Medicine.objects.create(
            name='Amoxicillin',
            category='Capsules',
            strength='250mg',
            manufacturer='GSK',
            unit='Strip of 10',
        )
        MedicineBatch.objects.create(
            medicine=med,
            supplier=self.supplier,
            batch_number='SUP-B1',
            expiry_date=timezone.localdate() + timedelta(days=60),
            quantity=30,
            purchase_price='12.00',
            selling_price='18.00',
        )

        self.client.force_authenticate(user=self.owner)
        resp = self.client.delete(f'/api/suppliers/{self.supplier.pk}/')
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
