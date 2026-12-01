
from django.db import models


class Dish(models.Model):
    name = models.CharField(max_length=100)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.name


class RestaurantTable(models.Model):
    number = models.PositiveIntegerField(unique=True)
    seats = models.PositiveIntegerField(default=2)
    is_available = models.BooleanField(default=True)

    def __str__(self):
        return f"Table {self.number}"


class Reservation(models.Model):
    table = models.ForeignKey(
        RestaurantTable,
        on_delete=models.CASCADE,
        related_name='reservations'
    )
    customer_name = models.CharField(max_length=100)
    reservation_date = models.DateField()
    reservation_time = models.TimeField()
    guests = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"{self.customer_name} - Table {self.table.number}"


class Order(models.Model):

    class OrderType(models.TextChoices):
        DINE_IN = 'dine_in', 'В ресторане'
        PICKUP = 'pickup', 'Самовывоз'

    class Status(models.TextChoices):
        NEW = 'new', 'Новый'
        ACCEPTED = 'accepted', 'Принят'
        PREPARING = 'preparing', 'Готовится'
        READY = 'ready', 'Готов'
        COMPLETED = 'completed', 'Завершён'
        CANCELLED = 'cancelled', 'Отменён'

    customer_name = models.CharField(max_length=100)

    order_type = models.CharField(
        max_length=20,
        choices=OrderType.choices,
        default=OrderType.PICKUP
    )

    table = models.ForeignKey(
        RestaurantTable,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name='orders'
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.NEW
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Order #{self.id} - {self.customer_name}'

    
class OrderItem(models.Model):
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items'
    )

    dish = models.ForeignKey(
        Dish,
        on_delete=models.PROTECT
    )

    quantity = models.PositiveIntegerField(default=1)

    price = models.DecimalField(
        max_digits=8,
        decimal_places=2
    )

    def __str__(self):
        return f'{self.dish.name} x {self.quantity}'