from rest_framework.permissions import BasePermission


class IsStaffOrCook(BasePermission):
    """
    Доступ только для сотрудников и поваров.
    """

    def has_permission(self, request, view):
        user = request.user

        return (
            user.is_authenticated
            and (
                user.is_superuser
                or user.groups.filter(name__in=['staff', 'cook']).exists()            )
        )