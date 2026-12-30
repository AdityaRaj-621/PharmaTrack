from datetime import timedelta
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from inventory.models import Medicine, MedicineBatch
from suppliers.models import Supplier
from .models import ReturnRequest


class ReturnsWorkflowTests(APITestCase):

    def setUp(self):
        self.owner = User.objects.create_user(
            username='owner_ret',
            email='owner_ret@example.com',
            password='StrongPassword123!',
            role='OWNER',
        )
        self.staff = User.objects.create_user(
            username='staff_ret',
            email='staff_ret@example.com',
            password='StrongPassword123!',
            role='STAFF',
        )
        self.supplier = Supplier.objects.create(
            name='HealthSupply',
            contact_person='Meera',
            phone_number='9876511111',
            address='Pune',
        )
        self.medicine = Medicine.objects.create(
            name='Cetirizine',
            category='Tablets',
            strength='10mg',
            manufacturer='DrReddy',
            unit='Strip of 10',
        )
        self.batch = MedicineBatch.objects.create(
            medicine=self.medicine,
            supplier=self.supplier,
            batch_number='RET-B1',
            expiry_date=timezone.localdate() + timedelta(days=15),
            quantity=30,
            purchase_price='8.00',
            selling_price='12.00',
        )

    def test_staff_create_forces_pending_and_cannot_update(self):
        self.client.force_authenticate(user=self.staff)
        resp = self.client.post(
            '/api/returns/',
            {
                'batch': self.batch.pk,
                'quantity': 5,
                'reason': 'Expiring soon',
                'status': 'COMPLETED',  # Must be forced to PENDING
            },
            format='json',
        )
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(resp.data['status'], 'PENDING')

        ret_id = resp.data['id']
        patch_resp = self.client.patch(
            f'/api/returns/{ret_id}/',
            {'status': 'APPROVED'},
            format='json',
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_403_FORBIDDEN)

        self.batch.refresh_from_db()
        self.assertEqual(self.batch.quantity, 30)

    def test_approve_then_complete_deducts_stock_once(self):
        ret = ReturnRequest.objects.create(
            batch=self.batch,
            quantity=10,
            reason='Near expiry',
            status='PENDING',
        )
        self.client.force_authenticate(user=self.owner)

        # Cannot jump directly from PENDING -> COMPLETED
        jump = self.client.patch(
            f'/api/returns/{ret.pk}/',
            {'status': 'COMPLETED'},
            format='json',
        )
        self.assertEqual(jump.status_code, status.HTTP_400_BAD_REQUEST)

        # Approve does not deduct stock
        approve = self.client.patch(
            f'/api/returns/{ret.pk}/',
            {'status': 'APPROVED'},
            format='json',
        )
        self.assertEqual(approve.status_code, status.HTTP_200_OK)
        self.batch.refresh_from_db()
        self.assertEqual(self.batch.quantity, 30)

        # Complete deducts stock
        complete = self.client.patch(
            f'/api/returns/{ret.pk}/',
            {'status': 'COMPLETED'},
            format='json',
        )
        self.assertEqual(complete.status_code, status.HTTP_200_OK)
        self.batch.refresh_from_db()
        self.assertEqual(self.batch.quantity, 20)

        # Cannot reopen COMPLETED return
        reopen = self.client.patch(
            f'/api/returns/{ret.pk}/',
            {'status': 'PENDING'},
            format='json',
        )
        self.assertEqual(reopen.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejected_return_cannot_be_reopened_and_stale_reject_allowed(self):
        ret = ReturnRequest.objects.create(
            batch=self.batch,
            quantity=25,
            reason='Return batch',
            status='PENDING',
        )
        # Drop available stock below return quantity
        self.batch.quantity = 10
        self.batch.save(update_fields=['quantity'])

        self.client.force_authenticate(user=self.owner)
        reject = self.client.patch(
            f'/api/returns/{ret.pk}/',
            {'status': 'REJECTED'},
            format='json',
        )
        self.assertEqual(reject.status_code, status.HTTP_200_OK)

        reopen = self.client.patch(
            f'/api/returns/{ret.pk}/',
            {'status': 'APPROVED'},
            format='json',
        )
        self.assertEqual(reopen.status_code, status.HTTP_400_BAD_REQUEST)
