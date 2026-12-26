
from rest_framework.permissions import BasePermission


class IsOwner(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == 'OWNER'
        )


class IsOwnerOrReadOnly(BasePermission):

    def has_permission(self, request, view):

        if not request.user.is_authenticated:
            return False

        if request.method in ['GET', 'HEAD', 'OPTIONS']:
            return request.user.role in ['OWNER', 'STAFF']

        return request.user.role == 'OWNER'


class IsOwnerOrStaffForReturns(BasePermission):

    def has_permission(self, request, view):

        if not request.user.is_authenticated:
            return False

        # OWNER and STAFF can view and create return requests
        if request.method in ['GET', 'HEAD', 'OPTIONS', 'POST']:
            return request.user.role in ['OWNER', 'STAFF']

        # Only OWNER can update or delete return requests
        return request.user.role == 'OWNER'
