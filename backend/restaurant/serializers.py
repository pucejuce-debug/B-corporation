
from django.utils import timezone
from django.db import transaction
from rest_framework import serializers
from .models import Dish, RestaurantTable, Reservation, Order

from .models import (
    Dish,
    RestaurantTable,
    Reservation,
    Order,
    OrderItem,
)


class DishSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dish
        fields = ['id', 'name', 'price', 'description']


class RestaurantTableSerializer(serializers.ModelSerializer):
    class Meta:
        model = RestaurantTable
        fields = ['id', 'number', 'seats', 'is_available']


class ReservationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reservation
        fields = [
            'id',
            'table',
            'customer_name',
            'reservation_date',
            'reservation_time',
            'guests',
        ]

    def validate(self, attrs):
        table = attrs.get('table', self.instance.table if self.instance else None)
        guests = attrs.get('guests', self.instance.guests if self.instance else 1)

        if table and guests > table.seats:
            raise serializers.ValidationError(
                {'guests': f'В этом столике только {table.seats} мест.'}
            )

        reservation_date = attrs.get(
            'reservation_date',
            self.instance.reservation_date if self.instance else None
        )

        if reservation_date and reservation_date < timezone.localdate():
            raise serializers.ValidationError(
                {'reservation_date': 'Нельзя забронировать столик на прошедшую дату.'}
            )

        reservation_time = attrs.get(
            'reservation_time',
            self.instance.reservation_time if self.instance else None
        )

        if table and reservation_date and reservation_time:
            conflicting_reservation = Reservation.objects.filter(
                table=table,
                reservation_date=reservation_date,
                reservation_time=reservation_time
            )

            if self.instance:
                conflicting_reservation = conflicting_reservation.exclude(
                    pk=self.instance.pk
                )

            if conflicting_reservation.exists():
                raise serializers.ValidationError(
                    {'reservation_time': 'Этот столик уже забронирован на указанное время.'}
                )

        return attrs


class OrderItemSerializer(serializers.ModelSerializer):
    dish_name = serializers.CharField(source='dish.name', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'dish', 'dish_name', 'quantity', 'price']
        read_only_fields = ['price']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)

    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id',
            'customer_name',
            'order_type',
            'table',
            'status',
            'created_at',
            'items',
            'total_price',
        ]
        read_only_fields = ['id', 'status', 'created_at', 'total_price']

    def validate(self, attrs):
        order_type = attrs.get(
            'order_type',
            self.instance.order_type if self.instance else Order.OrderType.PICKUP
        )
        table = attrs.get(
            'table',
            self.instance.table if self.instance else None
        )

        if order_type == Order.OrderType.DINE_IN and table is None:
            raise serializers.ValidationError(
                {'table': 'Для заказа в ресторане необходимо выбрать столик.'}
            )

        if order_type == Order.OrderType.PICKUP and table is not None:
            raise serializers.ValidationError(
                {'table': 'Для самовывоза столик указывать не нужно.'}
            )

        if not self.instance and not attrs.get('items'):
            raise serializers.ValidationError(
                {'items': 'Добавьте хотя бы одно блюдо в заказ.'}
            )

        return attrs

    def get_total_price(self, obj):
        return sum(
            (item.price * item.quantity for item in obj.items.all()),
            start=0
        )

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop('items')

        order = Order.objects.create(**validated_data)

        for item_data in items_data:
            dish = item_data['dish']

            OrderItem.objects.create(
                order=order,
                dish=dish,
                quantity=item_data['quantity'],
                price=dish.price,
            )

        return order

class OrderStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ['id', 'status']
        read_only_fields = ['id']