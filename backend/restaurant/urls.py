from django.urls import path
from .views import (
    DishListAPIView,
    DishDetailAPIView,
    RestaurantTableListAPIView,
    RestaurantTableDetailAPIView,
    ReservationListAPIView,
    ReservationDetailAPIView,
    OrderListAPIView,
    OrderDetailAPIView,
    OrderStatusUpdateAPIView,
)

urlpatterns = [
    path('dishes/', DishListAPIView.as_view(), name='dish-list'),
    path('dishes/<int:pk>/', DishDetailAPIView.as_view(), name='dish-detail'),

    path('tables/', RestaurantTableListAPIView.as_view(), name='table-list'),
    path('tables/<int:pk>/', RestaurantTableDetailAPIView.as_view(), name='table-detail'),

    path('reservations/', ReservationListAPIView.as_view(), name='reservation-list'),
    path('reservations/<int:pk>/', ReservationDetailAPIView.as_view(), name='reservation-detail'),

    path('orders/', OrderListAPIView.as_view(), name='order-list'),
    path('orders/<int:pk>/', OrderDetailAPIView.as_view(), name='order-detail'),

    path(
        'orders/<int:pk>/status/',
        OrderStatusUpdateAPIView.as_view(),
        name='order-status-update'
    ),
]