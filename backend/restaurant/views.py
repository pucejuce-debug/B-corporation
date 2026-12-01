
from rest_framework import generics
from .permissions import IsStaffOrCook
from .models import Dish, Order, RestaurantTable, Reservation
from .serializers import (
    DishSerializer,
    OrderSerializer,
    OrderStatusSerializer,
    RestaurantTableSerializer,
    ReservationSerializer,
)


class DishListAPIView(generics.ListCreateAPIView):
    queryset = Dish.objects.all()
    serializer_class = DishSerializer


class DishDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Dish.objects.all()
    serializer_class = DishSerializer


class RestaurantTableListAPIView(generics.ListCreateAPIView):
    queryset = RestaurantTable.objects.all()
    serializer_class = RestaurantTableSerializer


class RestaurantTableDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = RestaurantTable.objects.all()
    serializer_class = RestaurantTableSerializer


class ReservationListAPIView(generics.ListCreateAPIView):
    queryset = Reservation.objects.all()
    serializer_class = ReservationSerializer


class ReservationDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Reservation.objects.all()
    serializer_class = ReservationSerializer


class OrderListAPIView(generics.ListCreateAPIView):
    queryset = Order.objects.all().prefetch_related('items__dish')
    serializer_class = OrderSerializer


class OrderDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Order.objects.all().prefetch_related('items__dish')
    serializer_class = OrderSerializer


class OrderStatusUpdateAPIView(generics.UpdateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderStatusSerializer
    permission_classes = [IsStaffOrCook]
    http_method_names = ['patch']