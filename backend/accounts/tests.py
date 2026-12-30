from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import User


class AccountsAPITests(APITestCase):

    def setUp(self):
        self.owner = User.objects.create_user(
            username='owner_user',
            email='owner@example.com',
            password='StrongPassword123!',
            role='OWNER',
        )
        self.staff = User.objects.create_user(
            username='staff_user',
            email='staff@example.com',
            password='StrongPassword123!',
            role='STAFF',
        )

    def test_token_obtain_and_refresh(self):
        response = self.client.post(
            reverse('token_obtain_pair'),
            {'username': 'owner_user', 'password': 'StrongPassword123!'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

        refresh_resp = self.client.post(
            reverse('token_refresh'),
            {'refresh': response.data['refresh']},
            format='json',
        )
        self.assertEqual(refresh_resp.status_code, status.HTTP_200_OK)
        self.assertIn('access', refresh_resp.data)

    def test_invalid_login_rejected(self):
        response = self.client.post(
            reverse('token_obtain_pair'),
            {'username': 'owner_user', 'password': 'WrongPassword'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_me_requires_auth_and_excludes_password(self):
        unauth = self.client.get(reverse('me'))
        self.assertEqual(unauth.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.force_authenticate(user=self.staff)
        response = self.client.get(reverse('me'))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], 'staff_user')
        self.assertEqual(response.data['role'], 'STAFF')
        self.assertNotIn('password', response.data)

    def test_register_is_owner_only_and_forces_staff_role(self):
        payload = {
            'username': 'new_staff',
            'email': 'newstaff@example.com',
            'password': 'StrongPassword123!',
            'role': 'OWNER',  # Must be ignored
        }

        self.client.force_authenticate(user=self.staff)
        forbidden = self.client.post(reverse('register'), payload, format='json')
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.owner)
        created = self.client.post(reverse('register'), payload, format='json')
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        self.assertNotIn('password', created.data)

        new_user = User.objects.get(username='new_staff')
        self.assertEqual(new_user.role, 'STAFF')
        self.assertTrue(new_user.check_password('StrongPassword123!'))

    def test_register_duplicate_email_rejected(self):
        self.client.force_authenticate(user=self.owner)
        response = self.client.post(
            reverse('register'),
            {
                'username': 'dup_email_user',
                'email': 'STAFF@example.com',
                'password': 'StrongPassword123!',
            },
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', response.data)

    def test_staff_list_and_update_owner_only(self):
        self.client.force_authenticate(user=self.staff)
        self.assertEqual(
            self.client.get(reverse('staff_list')).status_code,
            status.HTTP_403_FORBIDDEN,
        )

        self.client.force_authenticate(user=self.owner)
        list_resp = self.client.get(reverse('staff_list'))
        self.assertEqual(list_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_resp.data), 2)
        for user_data in list_resp.data:
            self.assertNotIn('password', user_data)

        # Deactivate staff succeeds
        deactivate = self.client.patch(
            reverse('staff_detail', args=[self.staff.pk]),
            {'is_active': False},
            format='json',
        )
        self.assertEqual(deactivate.status_code, status.HTTP_200_OK)
        self.staff.refresh_from_db()
        self.assertFalse(self.staff.is_active)

        # Cannot deactivate owner
        owner_deactivate = self.client.patch(
            reverse('staff_detail', args=[self.owner.pk]),
            {'is_active': False},
            format='json',
        )
        self.assertEqual(owner_deactivate.status_code, status.HTTP_400_BAD_REQUEST)

    def test_change_password(self):
        self.client.force_authenticate(user=self.staff)
        wrong = self.client.post(
            reverse('change_password'),
            {'current_password': 'WrongPassword!', 'new_password': 'AnotherStrongPassword123!'},
            format='json',
        )
        self.assertEqual(wrong.status_code, status.HTTP_400_BAD_REQUEST)

        ok = self.client.post(
            reverse('change_password'),
            {'current_password': 'StrongPassword123!', 'new_password': 'AnotherStrongPassword123!'},
            format='json',
        )
        self.assertEqual(ok.status_code, status.HTTP_200_OK)
        self.staff.refresh_from_db()
        self.assertTrue(self.staff.check_password('AnotherStrongPassword123!'))
